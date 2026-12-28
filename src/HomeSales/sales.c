/* Optional VISE plug-in for Snapmatic+. No imports from Homestead, no game calls
   on the worker. Only new, settled home purchases in this session are published.
   All writes are confined to the Snapmatic+ sales directory. */
#define WIN32_LEAN_AND_MEAN
#include <windows.h>
#include <wchar.h>
#include <stdio.h>
#include <stdint.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>
#include "../vise.h"
#define PATHLEN 1536
#define LIMIT (4*1024*1024)
typedef wchar_t Path[PATHLEN];
static Path app, hs, data, output;
static char journal[LIMIT+1], ledger[LIMIT+1], owned[512*1024], homes[512*1024];
static unsigned char photo[8*1024*1024];
static long long started;
static int join(Path dst,const wchar_t *base,const wchar_t *file){
    int n=swprintf(dst,PATHLEN,L"%ls\\%ls",base,file);
    return n>0 && n<PATHLEN;
}
static int folder(const wchar_t *path){
    DWORD a=GetFileAttributesW(path);
    return a!=INVALID_FILE_ATTRIBUTES && (a&FILE_ATTRIBUTE_DIRECTORY) && !(a&FILE_ATTRIBUTE_REPARSE_POINT);
}
static int missing(void){DWORD e=GetLastError();return e==ERROR_FILE_NOT_FOUND||e==ERROR_PATH_NOT_FOUND;}
/* Do not take a lock on files Homestead might be writing. Reject partial reads. */
static int readat(const wchar_t *dir,const wchar_t *file,void *buf,DWORD cap){
    Path path;
    if(!join(path,dir,file))return -1;
    HANDLE h=CreateFileW(path,GENERIC_READ,FILE_SHARE_READ|FILE_SHARE_WRITE|FILE_SHARE_DELETE,NULL,OPEN_EXISTING,FILE_FLAG_OPEN_REPARSE_POINT,NULL);
    if(h==INVALID_HANDLE_VALUE)return missing()?-2:-1;
    BY_HANDLE_FILE_INFORMATION a,b;DWORD got=0;
    int ok=GetFileInformationByHandle(h,&a)&&!(a.dwFileAttributes&(FILE_ATTRIBUTE_DIRECTORY|FILE_ATTRIBUTE_REPARSE_POINT))&&
        !a.nFileSizeHigh&&a.nFileSizeLow<cap&&ReadFile(h,buf,a.nFileSizeLow,&got,NULL)&&got==a.nFileSizeLow&&
        GetFileInformationByHandle(h,&b)&&b.nFileSizeLow==got&&!CompareFileTime(&a.ftLastWriteTime,&b.ftLastWriteTime);
    CloseHandle(h);
    if(!ok)return -1;
    ((char*)buf)[got]=0;return (int)got;
}
static int publish(const wchar_t *file,const void *buf,DWORD size){
    Path path,tmp;
    if(!folder(output)||!join(path,output,file)||swprintf(tmp,PATHLEN,L"%ls.%lu.tmp",path,GetCurrentProcessId())<0)return 0;
    HANDLE h=CreateFileW(tmp,GENERIC_WRITE,0,NULL,CREATE_NEW,FILE_ATTRIBUTE_NORMAL,NULL);
    if(h==INVALID_HANDLE_VALUE)return 0;
    DWORD wrote;
    int ok=WriteFile(h,buf,size,&wrote,NULL)&&wrote==size;
    CloseHandle(h);
    if(ok&&MoveFileExW(tmp,path,MOVEFILE_REPLACE_EXISTING|MOVEFILE_WRITE_THROUGH))return 1;
    DeleteFileW(tmp);return 0;
}
static int image(const char *key){
    wchar_t rel[64],name[32];
    swprintf(name,32,L"%hs.jpg",key);
    for(int i=0;i<2;i++){
        swprintf(rel,64,L"properties\\%hs%ls.jpg",key,i?L"-card":L"");
        int n=readat(hs,rel,photo,sizeof photo);
        if(n>128 && !memcmp(photo,"\xff\xd8\xff",3) && photo[n-2]==255 && photo[n-1]==217)
            return publish(name,photo,(DWORD)n);
    }
    return 0;
}
static int fields(char *s,char **v,int max){
    int n=0;
    do{v[n++]=s;s=strchr(s,'\t');if(s)*s++=0;}while(s&&n<max);
    return n;
}
static long long decimal(const char *s){
    if(!*s||s[strspn(s,"0123456789")]||strlen(s)>12)return -1;
    return strtoll(s,NULL,10);
}
static int hexkey(const char *s){
    return strlen(s)==8&&strspn(s,"0123456789abcdefABCDEF")==8;
}
static int listing(const char *key){
    /* Homestead type 5 denotes residential listings. Garages are type 4. */
    for(char *s=homes;s&&*s;){
        if(!_strnicmp(s,key,8)&&!strncmp(s+8,"\t5\t",3))return 1;
        s=strchr(s,'\n');if(s)s++;
    }
    return 0;
}
static char buyer(const char *value){
    if(!_stricmp(value,"ffffffffc0000003")||!_stricmp(value,"c0000003"))return 'j';
    if(!_stricmp(value,"ffffffffc0000002")||!_stricmp(value,"c0000002"))return 'l';
    return 0;
}
/* Split ledger once. The inventory on "added" identifies the buyer even when
   Snapmatic+ is closed or the other character opens the phone first. */
typedef struct {char *key;long long at,price;char actor;} Receipt;
static Receipt added[4096];
static int receipts(long long now){
    int n=0;char *ctx=NULL;
    for(char *s=strtok_s(ledger,"\r\n",&ctx);s;s=strtok_s(NULL,"\r\n",&ctx)){
        char *v[8];
        if(*s=='#'||fields(s,v,8)<7||strcmp(v[6],"added")||!hexkey(v[2]))continue;
        long long t=decimal(v[0]),price=decimal(v[4]);char k=buyer(v[5]);
        if(t<started||t>now+1||price<0||!k)continue;
        if(n>=4096)return -1;
        added[n++]=(Receipt){v[2],t,price,k};
    }
    return n;
}
static char paid(const char *key,long long t,long long price,int n){
    char k=0;long long closest=4;
    for(int i=0;i<n;i++){
        Receipt *r=added+i;
        if(_stricmp(r->key,key)||price!=r->price)continue;
        long long d=llabs(t-r->at);
        if(d<closest){k=r->actor;closest=d;}
        else if(d==closest&&k!=r->actor)k=0;
    }
    return k;
}
static const char header[]="# Snapmatic+ Homestead 1\n";
static int sync_sales(const wchar_t *dir,long long now){
    if(readat(dir,L"homestead-ledger.tsv",ledger,sizeof ledger)<=0||
       strncmp(ledger,"# homestead ledger 2:",strlen("# homestead ledger 2:")))return -1;
    int count=receipts(now);if(count<=0)return count;
    if(readat(dir,L"homestead-owned.tsv",owned,sizeof owned)<=0||
       strncmp(owned,"# homestead owned 1:",strlen("# homestead owned 1:"))||
       readat(hs,L"listings.tsv",homes,sizeof homes)<=0)return -1;
    if(!CreateDirectoryW(output,NULL)&&GetLastError()!=ERROR_ALREADY_EXISTS)return -1;
    if(!folder(output))return -1;
    int len=readat(output,L"sold.txt",journal,sizeof journal);
    if(len==-2){strcpy(journal,header);len=(int)strlen(header);}
    if(len<=0||strncmp(journal,header,strlen(header))||journal[len-1]!='\n'||strlen(journal)!=(size_t)len)return -1;
    char *ctx=NULL;int changes=0;
    for(char *s=strtok_s(owned,"\r\n",&ctx);s;s=strtok_s(NULL,"\r\n",&ctx)){
        char *v[4];
        if(*s=='#'||fields(s,v,4)<4||!hexkey(v[1])||!*v[3]||strlen(v[3])>240)continue;
        long long t=decimal(v[0]),price=decimal(v[2]);
        if(t<started||t>now+1||price<0||!listing(v[1]))continue;
        char actor=paid(v[1],t,price,count);if(!actor)continue;
        char id[64];_strlwr(v[1]);
        snprintf(id,sizeof id,"\n%lld\t%s\t",t,v[1]);
        if(strstr(journal,id))continue;
        if(sizeof journal-(size_t)len<350)return -1;
        int pic=image(v[1]);
        int wrote=snprintf(journal+len,sizeof journal-len,"%s%c\t%lld\t%d\t%s\n",id+1,actor,price,pic,v[3]);
        if(wrote<=0||(size_t)wrote>=sizeof journal-len)return -1;
        len+=wrote;changes++;
    }
    if(changes&&!publish(L"sold.txt",journal,(DWORD)len))return -1;
    return changes;
}
static int setup(const wchar_t *root){
    Path index;
    return join(app,root,L"scripts\\phone_kit\\apps\\snapplus")&&join(index,app,L"index.html")&&
           GetFileAttributesW(index)!=INVALID_FILE_ATTRIBUTES&&join(output,app,L"sales")&&join(hs,root,L"mods\\Homestead");
}
static int locate(void){
    Path roaming;DWORD n=GetEnvironmentVariableW(L"APPDATA",roaming,PATHLEN);
    if(!n||n>=PATHLEN||!join(data,roaming,L"app.skuza.vodka\\data"))return 0;
    /* Accept the launcher's non-default absolute data folder as well. */
    static char cfg[262144];char tmp[PATHLEN*4];
    if(readat(roaming,L"app.skuza.vodka\\launcher-config.json",cfg,sizeof cfg)<=0)return 1;
    const char *p=strstr(cfg,"\"dataDir\"");
    if(!p||!(p=strchr(p+9,':')))return 1;
    p++;p+=strspn(p," \t\r\n");if(*p!='"')return 1;p++;
    size_t j=0;
    while(*p&&*p!='"'&&j<sizeof tmp-1){
        if(*p=='\\'){p++;if(*p!='\\'&&*p!='/')return 0;}
        tmp[j++]=*p++;
    }
    if(*p!='"')return 0;
    if(!j)return 1;
    tmp[j]=0;
    if(j<3||tmp[1]!=':'||(tmp[2]!='\\'&&tmp[2]!='/'))return 0;
    return MultiByteToWideChar(CP_UTF8,MB_ERR_INVALID_CHARS,tmp,-1,data,PATHLEN)>0;
}
typedef struct {FILETIME time[2]; DWORD size[2];} Signature;
static Signature last[2];
static int poll(int present,long long now){
    if(!present)return 0;
    int total=0;
    for(int slot=0;slot<2;slot++){
        const wchar_t *dir=slot?hs:data;
        if(!*dir)continue;
        Signature sig={0};int i;
        for(i=0;i<2;i++){
            Path path;WIN32_FILE_ATTRIBUTE_DATA d;
            if(!join(path,dir,i?L"homestead-owned.tsv":L"homestead-ledger.tsv")||
               !GetFileAttributesExW(path,GetFileExInfoStandard,&d)||!d.nFileSizeLow)break;
            sig.time[i]=d.ftLastWriteTime;sig.size[i]=d.nFileSizeLow;
        }
        if(i!=2||!memcmp(&sig,&last[slot],sizeof sig))continue;
        int n=sync_sales(dir,now);
        if(n>=0){last[slot]=sig;total+=n;}
    }
    return total;
}
#ifdef TEST_CLI
int wmain(int argc,wchar_t **argv){
    if(argc!=5||!setup(argv[1])||!locate())return 2;
    started=wcstoll(argv[2],NULL,10);
    int present=!wcscmp(argv[4],L"on");long long now=wcstoll(argv[3],NULL,10);
    printf("%d new, %d repeated\n",poll(present,now),0);
    return poll(present,now)?3:0;
}
#else
static HANDLE quit,worker;
static DWORD WINAPI run(void *arg){
    (void)arg;
    if(!locate())*data=0;
    do{
        poll(GetModuleHandleW(L"homestead.dll")!=NULL,(long long)time(NULL));
    }while(WaitForSingleObject(quit,750)==WAIT_TIMEOUT);
    return 0;
}
#define SV(t) ((vise_str_view_t){t,sizeof(t)-1})
VISE_PLUGIN_ENTRY(const vise_host_api_v1 *host,vise_plugin_info_v1 *info){
    if(!info||!vise_host_compatible(host))return VISE_ERR_ABI_MISMATCH;
    *info=(vise_plugin_info_v1){sizeof(*info),VISE_ABI_MAJOR,VISE_ABI_MINOR,SV("SnapPlusHomeSales"),SV("1.0.1"),SV("Snapmatic+")};
    Path root;DWORD n=GetModuleFileNameW(NULL,root,PATHLEN);
    if(!n||n>=PATHLEN||!wcsrchr(root,L'\\'))return VISE_ERR_UNAVAILABLE;
    *wcsrchr(root,L'\\')=0;
    if(!setup(root))return VISE_OK;
    started=(long long)time(NULL);
    quit=CreateEventW(NULL,TRUE,FALSE,NULL);
    if(!quit)return VISE_ERR_INTERNAL;
    worker=CreateThread(NULL,0,run,NULL,0,NULL);
    if(!worker){CloseHandle(quit);quit=NULL;return VISE_ERR_INTERNAL;}
    host->log(host->ctx,VISE_LOG_INFO,SV("[Snapmatic+] Optional Homestead sale reader ready (x64 1.0.1)"));
    return VISE_OK;
}
VISE_PLUGIN_SHUTDOWN(const vise_host_api_v1 *host){
    (void)host;
    if(worker){
        SetEvent(quit);WaitForSingleObject(worker,INFINITE);
        CloseHandle(worker);CloseHandle(quit);worker=quit=NULL;
    }
}
#endif
