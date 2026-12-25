using System;
using System.Drawing;
using System.Text;
using System.Runtime.InteropServices;
using System.Windows.Forms;

internal static class Shell {
    [StructLayout(LayoutKind.Sequential)] struct Rect { public int Left,Top,Right,Bottom; }
    delegate bool Visitor(IntPtr window, IntPtr state);
    [DllImport("user32.dll",CharSet=CharSet.Unicode)] static extern IntPtr FindWindow(string cls,string title);
    [DllImport("user32.dll",CharSet=CharSet.Unicode)] static extern IntPtr FindWindowEx(IntPtr parent,IntPtr after,string cls,string title);
    [DllImport("user32.dll")] static extern bool EnumWindows(Visitor callback,IntPtr state);
    [DllImport("user32.dll")] static extern IntPtr SendMessageTimeout(IntPtr hwnd,uint msg,IntPtr wp,IntPtr lp,uint flags,uint timeout,out IntPtr value);
    [DllImport("user32.dll")] static extern bool ScreenToClient(IntPtr hwnd,ref Point pt);
    [DllImport("user32.dll",SetLastError=true)] static extern IntPtr SetParent(IntPtr child,IntPtr parent);
    [DllImport("user32.dll")] public static extern IntPtr GetParent(IntPtr hwnd);
    [DllImport("user32.dll")] public static extern bool IsWindow(IntPtr hwnd);
    [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr hwnd);
    [DllImport("user32.dll",EntryPoint="GetWindowLongPtrW")] static extern IntPtr GetStyle(IntPtr hwnd,int key);
    [DllImport("user32.dll",EntryPoint="SetWindowLongPtrW")] static extern IntPtr SetStyle(IntPtr hwnd,int key,IntPtr val);
    [DllImport("user32.dll")] static extern bool SetWindowPos(IntPtr hwnd,IntPtr after,int x,int y,int w,int h,uint flags);
    [DllImport("user32.dll")] static extern bool SetLayeredWindowAttributes(IntPtr hwnd,uint color,byte opacity,int flags);
    [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
    [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr hwnd,out Rect rect);
    [DllImport("user32.dll")] static extern IntPtr WindowFromPoint(Point pt);
    [DllImport("user32.dll")] static extern IntPtr GetAncestor(IntPtr hwnd,uint flag);
    [DllImport("user32.dll",CharSet=CharSet.Unicode)] static extern int GetClassName(IntPtr hwnd,StringBuilder name,int size);
    [DllImport("user32.dll")] static extern short GetAsyncKeyState(int key);
    [DllImport("user32.dll")] static extern int GetWindowThreadProcessId(IntPtr hwnd,out uint pid);
    [DllImport("user32.dll")] public static extern bool SetProcessDpiAwarenessContext(IntPtr mode);
    [DllImport("user32.dll")] public static extern bool ReleaseCapture();
    [DllImport("user32.dll")] public static extern IntPtr SendMessage(IntPtr h,int m,IntPtr w,IntPtr l);
    [DllImport("oleacc.dll")] static extern int AccessibleObjectFromPoint(Point pt,[MarshalAs(UnmanagedType.Interface)] out Accessibility.IAccessible obj,[MarshalAs(UnmanagedType.Struct)] out object child);
    public static readonly IntPtr Zero=IntPtr.Zero;
    static IntPtr savedStyle,savedEx,icons;
    static bool raised;
    public static IntPtr Parent;
    public static bool Attached {get{return Parent!=Zero;}}
    public static Rectangle Area {get{return Screen.PrimaryScreen.Bounds;}}
    static string Class(IntPtr h){
        var s=new StringBuilder(96);GetClassName(h,s,s.Capacity);return s.ToString();
    }
    static bool DesktopClass(string s){return s=="Progman"||s=="WorkerW"||s=="SHELLDLL_DefView"||s=="SysListView32";}
    static IntPtr FindHost(){
        var prog=FindWindow("Progman",null);
        if(prog==Zero)return Zero;
        IntPtr tmp;
        // Ask Explorer to expose its wallpaper surface. Do not hide or move any Explorer window.
        SendMessageTimeout(prog,0x052c,(IntPtr)13,Zero,2,500,out tmp);
        SendMessageTimeout(prog,0x052c,(IntPtr)13,(IntPtr)1,2,500,out tmp);
        var host=Zero;
        icons=FindWindowEx(prog,Zero,"SHELLDLL_DefView",null);
        raised=icons!=Zero && FindWindowEx(prog,Zero,"WorkerW",null)!=Zero;
        if(raised)return prog;
        EnumWindows(delegate(IntPtr win,IntPtr unused){
            var view=FindWindowEx(win,Zero,"SHELLDLL_DefView",null);
            if(view==Zero)return true;
            icons=view;host=FindWindowEx(Zero,win,"WorkerW",null);
            return host==Zero;
        },Zero);
        if(host==Zero||!IsWindowVisible(host)||FindWindowEx(host,Zero,"SHELLDLL_DefView",null)!=Zero)return Zero;
        uint a,b;GetWindowThreadProcessId(prog,out a);GetWindowThreadProcessId(host,out b);
        return a==b?host:Zero;
    }
    public static bool Layout(IntPtr h){
        if(!Attached||!IsWindow(Parent)||!IsWindow(icons)||GetParent(h)!=Parent)return false;
        var r=Area;var pt=r.Location;
        if(!ScreenToClient(Parent,ref pt))return false;
        return SetWindowPos(h,raised?icons:(IntPtr)1,pt.X,pt.Y,r.Width,r.Height,0x70);
    }
    public static bool Attach(IntPtr h){
        var host=FindHost();
        if(host==Zero)return false;
        savedStyle=GetStyle(h,-16);savedEx=GetStyle(h,-20);
        SetStyle(h,-16,new IntPtr((savedStyle.ToInt64()&~0x80cf0000L)|0x40000000));
        SetStyle(h,-20,new IntPtr((savedEx.ToInt64()&~0x40000L)|0x80L|(raised?0x80000L:0)));
        SetParent(h,host);
        Parent=host;
        if(raised)SetLayeredWindowAttributes(h,0,255,2);
        if(!Layout(h)){Detach(h);return false;}
        return true;
    }
    public static void Detach(IntPtr h){
        if(!Attached)return;
        SetParent(h,Zero);
        SetStyle(h,-16,savedStyle);SetStyle(h,-20,savedEx);
        Parent=Zero;
        SetWindowPos(h,Zero,0,0,0,0,0x37);
    }
    public static bool Covered(IntPtr own){
        var front=GetForegroundWindow();Rect r;
        if(front==Zero||front==own||DesktopClass(Class(front))||!GetWindowRect(front,out r))return false;
        var a=Area;
        return r.Left<=a.Left && r.Top<=a.Top && r.Right>=a.Right && r.Bottom>=a.Bottom;
    }
    public static bool OnDesktop(Point p){
        if(!Area.Contains(p))return false;
        var h=WindowFromPoint(p);
        return DesktopClass(Class(h))&&DesktopClass(Class(GetAncestor(h,2)));
    }
    public static bool EmptySpace(Point p){
        if(Class(WindowFromPoint(p))!="SysListView32")return true;
        Accessibility.IAccessible obj=null;
        try{
            object child;
            if(AccessibleObjectFromPoint(p,out obj,out child)!=0||obj==null)return false;
            int role=Convert.ToInt32(obj.get_accRole(child));
            return role==33||role==10||role==9||role==16;
        }catch{return false;}
        finally{if(obj!=null&&Marshal.IsComObject(obj))Marshal.ReleaseComObject(obj);}
    }
    public static bool LeftDown {get{return (GetAsyncKeyState(1)&0x8000)!=0;}}
    public static string Description {get{return Attached?Class(Parent)+(raised?" / raised":" / classic"):"window";}}
}
