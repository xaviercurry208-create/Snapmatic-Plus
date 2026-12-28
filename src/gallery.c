/* Snapmatic+ | VISE 0.9.8. This worker reads completed in-game gallery saves.
   All writes are confined to the app's cache. No game API calls on the worker. */
#define WIN32_LEAN_AND_MEAN
#include <windows.h>
#include <wchar.h>
#include <stdio.h>
#include <stdint.h>
#include <string.h>
#include "vise.h"
#define PATHLEN 1536
#define MAX_ITEMS 1024
static wchar_t src[PATHLEN], app[PATHLEN];
static char json[MAX_ITEMS*100], prev[MAX_ITEMS*100];
static unsigned char data[2097152];
static HANDLE stop_event, worker;
static int join(wchar_t *dst,const wchar_t *base,const wchar_t *file){
    return swprintf(dst,PATHLEN,L"%ls\\%ls",base,file)>0;
}
static int write_own(const wchar_t *file,const void *buf,DWORD size) {
    wchar_t temp[PATHLEN], dest[PATHLEN];
    if(!join(dest,app,file)||swprintf(temp,PATHLEN,L"%ls.part",dest)<0) return 0;
    HANDLE h=CreateFileW(temp,GENERIC_WRITE,0,NULL,CREATE_ALWAYS,FILE_ATTRIBUTE_NORMAL,NULL);
    if(h==INVALID_HANDLE_VALUE) return 0;
    DWORD wrote=0;
    int ok=WriteFile(h,buf,size,&wrote,NULL)&&wrote==size;
    CloseHandle(h);
    if(ok&&MoveFileExW(temp,dest,MOVEFILE_REPLACE_EXISTING)) return 1;
    DeleteFileW(temp);
    return 0;
}
static int cache(const WIN32_FIND_DATAW *fd,char *key,ULONGLONG stamp){
    const wchar_t *fn=fd->cFileName;
    if(wcslen(fn)<7 || wcslen(fn)>16 || wcsncmp(fn,L"GA41",4) ||
       (fn[4]!=L'1'&&fn[4]!=L'2') || fn[5]!=L'_' ||
       fn[6+wcsspn(fn+6,L"0123456789")] || (fd->dwFileAttributes&(FILE_ATTRIBUTE_DIRECTORY|FILE_ATTRIBUTE_REPARSE_POINT))) return 0;
    if(fd->nFileSizeHigh||fd->nFileSizeLow<440||fd->nFileSizeLow>sizeof(data)) return 0;
    snprintf(key,64,"%c%ls_%llu",fn[4]==L'1'?'j':'l',fn+6,stamp);
    wchar_t path[PATHLEN],rel[112];
    swprintf(rel,112,L"gallery\\%hs.jpg",key);
    if(!join(path,app,rel))return 0;
    if(GetFileAttributesW(path)!=INVALID_FILE_ATTRIBUTES)return 1;
    if(!join(path,src,fn))return 0;
    HANDLE h=CreateFileW(path,GENERIC_READ,FILE_SHARE_READ,NULL,OPEN_EXISTING,FILE_ATTRIBUTE_NORMAL,NULL);
    if(h==INVALID_HANDLE_VALUE)return 0;
    DWORD size=0;
    FILETIME time;
    int ok=GetFileTime(h,NULL,NULL,&time)&&!CompareFileTime(&time,&fd->ftLastWriteTime)&&
       ReadFile(h,data,fd->nFileSizeLow,&size,NULL)&&size==fd->nFileSizeLow;
    CloseHandle(h);
    if(!ok || memcmp(data,"ASAV",4) || memcmp(data+396,"\xff\xd8\xff",3))return 0;
    DWORD end=398;
    while(end+1<size && !(data[end]==0xff && data[end+1]==0xd9))end++;
    if(end+1>=size || end-396<256) return 0;
    return write_own(rel,data+396,end+2-396);
}
static int scan(void) {
    wchar_t mask[PATHLEN];
    WIN32_FIND_DATAW f;
    if(!join(mask,src,L"GA41?_*"))return -1;
    HANDLE it=FindFirstFileW(mask,&f);
    int len=0,n=0;
    json[len++]='[';
    if(it!=INVALID_HANDLE_VALUE){
        do {
            if(stop_event&&WaitForSingleObject(stop_event,0)==WAIT_OBJECT_0){FindClose(it);return -1;}
            char id[64];
            ULONGLONG t=(((ULONGLONG)f.ftLastWriteTime.dwHighDateTime)<<32)|f.ftLastWriteTime.dwLowDateTime;
            if(cache(&f,id,t)){
                len+=snprintf(json+len,sizeof(json)-len,"%s{\"id\":\"%s\",\"t\":%llu}",n?",":"",id,t/10000ULL-11644473600000ULL);
                n++;
            }
        } while(n<MAX_ITEMS && FindNextFileW(it,&f));
        FindClose(it);
    }else if(GetLastError()!=ERROR_FILE_NOT_FOUND)return -1;
    json[len++]=']';json[len]=0;
    if(strcmp(prev,json)){
        if(!write_own(L"gallery.json",json,(DWORD)len))return -1;
        memcpy(prev,json,len+1);
    }
    return n;
}
static int init_dirs(void){
    wchar_t base[PATHLEN],dir[PATHLEN];
    DWORD len=GetEnvironmentVariableW(L"APPDATA",base,PATHLEN);
    if(!len||len>=PATHLEN||!join(src,base,L"app.skuza.vodka\\data\\7952987A\\storage"))return 0;
    if(!join(dir,app,L"gallery"))return 0;
    return CreateDirectoryW(dir,NULL)||GetLastError()==ERROR_ALREADY_EXISTS;
}
#ifdef TEST_CLI
int wmain(int argc,wchar_t **argv){
    if((argc!=2&&argc!=3)||wcslen(argv[1])>=PATHLEN)return 2;
    wcscpy(app,argv[1]);
    if(!init_dirs())return 3;
    if(argc==3){if(wcslen(argv[2])>=PATHLEN)return 4;wcscpy(src,argv[2]);}
    int n=scan();printf("%d saved camera photos indexed\n",n);return n<0;
}
#else
static DWORD WINAPI sync_thread(void *unused){
    (void)unused;
    do { scan(); } while(WaitForSingleObject(stop_event,2800)==WAIT_TIMEOUT);
    return 0;
}
#define SV(str) ((vise_str_view_t){str,sizeof(str)-1})
VISE_PLUGIN_ENTRY(const vise_host_api_v1 *host,vise_plugin_info_v1 *info){
    if(!info||!vise_host_compatible(host)) return VISE_ERR_ABI_MISMATCH;
    *info=(vise_plugin_info_v1){sizeof(*info),VISE_ABI_MAJOR,VISE_ABI_MINOR,SV("SnapPlusGallery"),SV("1.0.1"),SV("Snapmatic+")};
    wchar_t root[PATHLEN];
    DWORD n=GetModuleFileNameW(NULL,root,PATHLEN);
    if(!n||n>=PATHLEN||!wcsrchr(root,L'\\'))return VISE_ERR_UNAVAILABLE;
    *wcsrchr(root,L'\\')=0;
    if(!join(app,root,L"scripts\\phone_kit\\apps\\snapplus")||!init_dirs())return VISE_ERR_UNAVAILABLE;
    stop_event=CreateEventW(NULL,TRUE,FALSE,NULL);
    if(!stop_event)return VISE_ERR_INTERNAL;
    worker=CreateThread(NULL,0,sync_thread,NULL,0,NULL);
    if(!worker){CloseHandle(stop_event);stop_event=NULL;return VISE_ERR_INTERNAL;}
    host->log(host->ctx,VISE_LOG_INFO,SV("[Snapmatic+] Local camera roll sync started (x64 1.0.1)"));
    return VISE_OK;
}
VISE_PLUGIN_SHUTDOWN(const vise_host_api_v1 *host){
    (void)host;
    if(worker){
        SetEvent(stop_event);WaitForSingleObject(worker,INFINITE);
        CloseHandle(worker);CloseHandle(stop_event);worker=stop_event=NULL;
    }
}
#endif

