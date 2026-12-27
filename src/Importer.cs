using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.IO;
using System.Linq;
using System.Security.Cryptography;
using System.Text;
using System.Web.Script.Serialization;
using System.Windows.Forms;

public sealed class Photo {
 public string id, file, caption, topic, place;
 public int width,height,seed;
 public int[] corners;
 public long time;
}
class Importer:Form {
 static readonly string root=Path.GetFullPath(Path.Combine(AppDomain.CurrentDomain.BaseDirectory,@"..\scripts\phone_kit\apps\snapplus\snapshots"));
 static readonly JavaScriptSerializer json=new JavaScriptSerializer();
 static string Add(string path,int[] corners,string caption,string topic,string place) {
  if(corners.Length!=8)throw new Exception("Select all four corners of the photo.");
  string ext=Path.GetExtension(path).ToLowerInvariant();
  if(ext!=".jpg"&&ext!=".png"&&ext!=".jpeg")throw new Exception("Choose a PNG or JPG screenshot.");
  int w,h;
  using(var im=Image.FromFile(path)){w=im.Width;h=im.Height;}
  for(int i=0;i<8;i+=2){
   int j=(i+2)%8,k=(i+4)%8;
   if(corners[i]<0||corners[i]>w||corners[i+1]<0||corners[i+1]>h||
     (long)(corners[j]-corners[i])*(corners[k+1]-corners[i+1])-(long)(corners[j+1]-corners[i+1])*(corners[k]-corners[i])<=0)
    throw new Exception("Start at the top left. Click clockwise around the photo.");
  }
  string id;
  using(var hash=SHA256.Create())using(var src=File.OpenRead(path)){
   id="snap"+BitConverter.ToString(hash.ComputeHash(src),0,10).Replace("-","").ToLowerInvariant();
  }
  if(!Directory.Exists(Path.GetDirectoryName(root)))throw new Exception("Could not find the Snapmatic+ app in the installed game.");
  Directory.CreateDirectory(root);
  var file=Path.Combine(root,"posts.json");
  using(var guard=new FileStream(Path.Combine(root,".importing"),FileMode.OpenOrCreate,FileAccess.ReadWrite,FileShare.None,4096,FileOptions.DeleteOnClose)){
   var posts=File.Exists(file)?json.Deserialize<List<Photo>>(File.ReadAllText(file)):new List<Photo>();
   var p=posts.Find(z=>z.id==id);
   bool fresh=p==null;
   if(fresh){
    p=new Photo{id=id,seed=new Random().Next(1,2147483646),time=DateTimeOffset.UtcNow.ToUnixTimeMilliseconds(),file=id+ext};posts.Add(p);
   }
   p.width=w;p.height=h;p.corners=corners;p.caption=caption.Trim();p.place=place.Trim();p.topic=topic;
   string photo=Path.Combine(root,p.file);
   if(!File.Exists(photo))File.Copy(path,photo);
   var tmp=file+"."+Guid.NewGuid().ToString("N")+".tmp";
   File.WriteAllText(tmp,json.Serialize(posts),new UTF8Encoding(false));
   if(File.Exists(file))File.Replace(tmp,file,null);else File.Move(tmp,file);
   return (fresh?"Added":"Updated")+" screenshot. "+posts.Count+" in rotation. Reopen Snapmatic+ to see the feed.";
  }
 }
 readonly PictureBox view=new PictureBox();
 readonly Label instruction=new Label();
 readonly TextBox cap=new TextBox(), place=new TextBox();
 readonly ComboBox topic=new ComboBox();
 readonly List<Point> pts=new List<Point>();
 readonly Button add=new Button();
 string source;
 RectangleF Area(){
  var im=view.Image;
  float scale=Math.Min(view.ClientSize.Width/(float)im.Width,view.ClientSize.Height/(float)im.Height);
  return new RectangleF((view.ClientSize.Width-im.Width*scale)/2,(view.ClientSize.Height-im.Height*scale)/2,im.Width*scale,im.Height*scale);
 }
 void LoadFile(string file) {
  try{
   var image=Image.FromFile(file);var old=view.Image;
   view.Image=image;if(old!=null)old.Dispose();source=file;
   pts.Clear();cap.Clear();place.Clear();topic.SelectedIndex=0;RefreshHelp();
  }catch(Exception e){MessageBox.Show(e.Message);}
 }
 void RefreshHelp(){
  string[] steps={"top left","top right","bottom right","bottom left"};
  instruction.Text=pts.Count<4?"Click the "+steps[pts.Count]+" corner of the photo. Leave the caption and phone frame outside the outline.":"Check the outline. Enter the caption and location if you want them shown.";
  add.Enabled=pts.Count==4;view.Invalidate();
 }
 Button MakeButton(Control parent,string text,int y,Action click){
  var b=new Button{Text=text,Left=18,Top=y,Width=280,Height=38,FlatStyle=FlatStyle.Flat,BackColor=Color.White,ForeColor=Color.FromArgb(40,39,50)};
  b.Click+=(s,e)=>click();parent.Controls.Add(b);return b;
 }
 void LabelAt(Control parent,string text,int top){
  parent.Controls.Add(new Label{Text=text,Left=18,Top=top,Width=282,Height=25});
 }
 public Importer(){
  Text="Snapmatic+   |   Add an original post";ClientSize=new Size(980,640);MinimumSize=new Size(850,670);
  StartPosition=FormStartPosition.CenterScreen;Font=new Font("Segoe UI",10);BackColor=Color.FromArgb(252,250,244);
  var panel=new Panel{Dock=DockStyle.Right,Width=318};
  view.Dock=DockStyle.Fill;view.BackColor=Color.FromArgb(26,26,31);view.SizeMode=PictureBoxSizeMode.Zoom;view.Cursor=Cursors.Cross;
  Controls.Add(view);Controls.Add(panel);
  var open=new OpenFileDialog{Title="Choose a Snapmatic screenshot",Filter="PNG and JPEG screenshots|*.png;*.jpg;*.jpeg"};
  MakeButton(panel,"Choose screenshot",18,()=>{if(open.ShowDialog()==DialogResult.OK)LoadFile(open.FileName);});
  instruction.SetBounds(18,70,282,88);instruction.Text="Open or drop an original Snapmatic screenshot here. You can mark a tilted photo too.";panel.Controls.Add(instruction);
  MakeButton(panel,"Undo last corner",160,()=>{if(pts.Count>0){pts.RemoveAt(pts.Count-1);RefreshHelp();}});
  MakeButton(panel,"Use entire photo",207,()=>{if(view.Image==null)return;int w=view.Image.Width,h=view.Image.Height;pts.Clear();pts.AddRange(new[]{new Point(0,0),new Point(w,0),new Point(w,h),new Point(0,h)});RefreshHelp();});
  LabelAt(panel,"Caption",267);cap.SetBounds(18,295,280,88);cap.Multiline=true;cap.MaxLength=220;panel.Controls.Add(cap);
  LabelAt(panel,"Location",393);place.SetBounds(18,421,280,32);place.MaxLength=40;panel.Controls.Add(place);
  LabelAt(panel,"Comment topic",461);topic.SetBounds(18,491,280,33);topic.DropDownStyle=ComboBoxStyle.DropDownList;
  topic.Items.AddRange(new object[]{"life","beach","cars","food","night","style","travel"});topic.SelectedIndex=0;panel.Controls.Add(topic);
  add=MakeButton(panel,"Add to NPC feed",550,()=>{
   try{instruction.Text=Add(source,pts.SelectMany(p=>new[]{p.X,p.Y}).ToArray(),cap.Text,topic.Text,place.Text);}
   catch(Exception e){MessageBox.Show(e.Message);}
  });
  add.BackColor=Color.FromArgb(31,31,36);add.ForeColor=Color.White;add.Enabled=false;
  view.MouseDown+=(s,e)=>{if(view.Image==null||pts.Count>=4)return;var a=Area();if(!a.Contains(e.X,e.Y))return;
   pts.Add(new Point((int)Math.Round((e.X-a.X)*view.Image.Width/a.Width),(int)Math.Round((e.Y-a.Y)*view.Image.Height/a.Height)));RefreshHelp();};
  view.Paint+=(s,e)=>{
   if(view.Image==null||pts.Count==0)return;
   var a=Area();var path=pts.Select(p=>new PointF(a.X+p.X*a.Width/view.Image.Width,a.Y+p.Y*a.Height/view.Image.Height)).ToArray();
   e.Graphics.SmoothingMode=SmoothingMode.AntiAlias;
   using(var pen=new Pen(Color.Gold,2)){
    if(path.Length==4)e.Graphics.DrawPolygon(pen,path);else if(path.Length>1)e.Graphics.DrawLines(pen,path);
    foreach(var p in path)e.Graphics.FillEllipse(Brushes.Gold,p.X-4,p.Y-4,8,8);
   }
  };
  AllowDrop=true;
  DragEnter+=(s,e)=>{if(e.Data.GetDataPresent(DataFormats.FileDrop))e.Effect=DragDropEffects.Copy;};
  DragDrop+=(s,e)=>LoadFile(((string[])e.Data.GetData(DataFormats.FileDrop))[0]);
 }
 [STAThread] static int Main(string[] args){
  if(args.Length==6&&args[0]=="--add"){
   try{Console.WriteLine(Add(args[1],args[2].Split(',').Select(int.Parse).ToArray(),args[3],args[4],args[5]));return 0;}
   catch(Exception e){Console.Error.WriteLine(e.Message);return 1;}
  }
  Application.EnableVisualStyles();Application.SetCompatibleTextRenderingDefault(false);
  using(var w=new Importer()){if(args.Length==1)w.LoadFile(args[0]);Application.Run(w);}return 0;
 }
}
