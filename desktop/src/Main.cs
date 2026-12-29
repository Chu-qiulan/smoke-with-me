using System;
using System.IO;
using System.Drawing;
using System.Globalization;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;
using Timer=System.Windows.Forms.Timer;

sealed class Balcony : Form {
    static readonly string Root=AppDomain.CurrentDomain.BaseDirectory;
    static readonly string Scene=Path.Combine(Root,"balcony.html");
    static readonly string Data=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"SmokeWithMe","DesktopPrototype");
    readonly WebView2 view=new WebView2();
    readonly NotifyIcon tray=new NotifyIcon();
    readonly Timer poll=new Timer{Interval=22}, checks=new Timer{Interval=850};
    readonly Panel bar=new Panel{Dock=DockStyle.Top,Height=44,BackColor=Color.FromArgb(37,30,51)};
    readonly Button pauseButton, audioButton, rateButton;
    readonly ContextMenuStrip rateMenu=new ContextMenuStrip();
    static readonly int[] Rates={15,30,60,90,120,0};
    int cap=60;
    string OptionsFile { get {return Path.Combine(test?testDir:Data,"desktop.txt");} }
    readonly ToolStripMenuItem pauseItem, audioItem, desktopItem, autoItem, inputItem, frameItem;
    readonly Label brand;
    readonly bool test, testDesktop;
    readonly string testDir;
    readonly StartupLink startup;
    readonly ToolStripMenuItem startupItem;
    readonly bool signIn;
    readonly string testStep;
    string lastMode="window";
    bool restoring;
    protected override bool ShowWithoutActivation { get {return signIn||restoring;} }
    Rectangle normal;
    bool mini,ready,paused,muted,blocked,holding,over,closing,runningTest,ignorePress;
    int health;
    Point prev,down;
    CoreWebView2 core;
    string url;
    public int Result=0;
    [STAThread]
    static int Main(string[] args){
        try{Shell.SetProcessDpiAwarenessContext((IntPtr)(-4));}catch(EntryPointNotFoundException){}
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        bool test=Array.IndexOf(args,"--test")>=0||Array.IndexOf(args,"--test-desktop")>=0;
        bool signIn=Array.IndexOf(args,"--startup")>=0;
        bool first;
        using(var mutex=new Mutex(true,test?@"Local\SmokeWithMe.Check":@"Local\SmokeWithMe.Desktop.Prototype",out first)){
            if(!first){
                if(!test&&!signIn)MessageBox.Show("Smoke with Me is already running. Double-click the cat in the system tray to return to the window.","Smoke with Me");
                return 1;
            }
            using(var app=new Balcony(test,Array.IndexOf(args,"--test-desktop")>=0,signIn,args)){
                Application.Run(app);return app.Result;
            }
        }
    }
    ToolStripMenuItem MenuItemFor(string text,Action click){
        var item=new ToolStripMenuItem(text);
        item.Click+=delegate{click();};tray.ContextMenuStrip.Items.Add(item);return item;
    }
    Button ActionButton(string text,int width,Action action,bool primary){
        var b=new Button{Dock=DockStyle.Right,Width=width,Text=text,FlatStyle=FlatStyle.Flat,
          ForeColor=primary?Color.FromArgb(45,31,50):Color.FromArgb(248,229,220),
          BackColor=primary?Color.FromArgb(255,191,147):bar.BackColor,Cursor=Cursors.Hand,TabStop=false};
        b.FlatAppearance.BorderSize=0;b.Click+=delegate{action();};bar.Controls.Add(b);return b;
    }
    Balcony(bool testing,bool desktopTest,bool startedAtLogin,string[] args){
        signIn=startedAtLogin;
        testStep=testing?Array.Find(args,arg=>arg.StartsWith("--cycle=")):null;
        test=testing;testDesktop=desktopTest;testDir=Path.Combine(Root,"..","checks");
        if(testStep!=null)testDir=Path.Combine(testDir,"restart");
        if(test){Directory.CreateDirectory(testDir);File.WriteAllText(Path.Combine(testDir,"run.txt"),"");}
        Text="Smoke with Me  |  Desktop Preview 0.3.1";
        Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        StartPosition=FormStartPosition.CenterScreen;
        BackColor=Color.FromArgb(37,30,51);
        Font=new Font("Segoe UI",9f);
        AutoScaleMode=AutoScaleMode.None;
        var wa=Screen.PrimaryScreen.WorkingArea;
        int w=Math.Min(1312,Math.Min((int)(wa.Width*.83),(int)((wa.Height-105)*1.53)));
        ClientSize=new Size(w,w*9/16+bar.Height);
        MinimumSize=new Size(640,410);
        if(test)ShowInTaskbar=false;
        tray.Icon=Icon;tray.Text="Smoke with Me  ·  Right-click for options";
        tray.ContextMenuStrip=new ContextMenuStrip();
        MenuItemFor("Window mode    F8",WindowMode);
        desktopItem=MenuItemFor("Set as wallpaper on primary display",DesktopMode);
        MenuItemFor("Mini mode (always on top)    F9",MiniMode);
        tray.ContextMenuStrip.Items.Add(new ToolStripSeparator());
        pauseItem=MenuItemFor("Pause",Pause);
        audioItem=MenuItemFor("Mute",Mute);
        autoItem=MenuItemFor("Pause for full-screen apps",UpdatePause);autoItem.CheckOnClick=true;autoItem.Checked=true;
        inputItem=MenuItemFor("Desktop mouse interaction",LeaveDesktop);inputItem.CheckOnClick=true;inputItem.Checked=true;
        frameItem=new ToolStripMenuItem("Frame rate");
        tray.ContextMenuStrip.Items.Add(frameItem);
        tray.ContextMenuStrip.Items.Add(new ToolStripSeparator());
        startup=new StartupLink(test?Path.Combine(testDir,"test-startup"):null);
        startupItem=MenuItemFor("Start with Windows",ToggleStartup);
        tray.ContextMenuStrip.Opening+=delegate{RefreshStartup();};
        if(!test||testStep!=null){
            try{
                if(File.Exists(OptionsFile)){
                    string[] options=File.ReadAllLines(OptionsFile);
                    autoItem.Checked=Array.IndexOf(options,"autoPause=off")<0;
                    inputItem.Checked=Array.IndexOf(options,"mouse=off")<0;
                    cap=ReadCap(options);
                    lastMode=ReadMode(options);
                }
            }catch(IOException){}catch(UnauthorizedAccessException){}
            autoItem.CheckedChanged+=delegate{SaveOptions();};
            inputItem.CheckedChanged+=delegate{SaveOptions();};
        }
        if(Array.IndexOf(args,"--window")>=0)lastMode="window";
        restoring=lastMode!="window";
        if(restoring){
            // Keep the initial frame outside all displays until the chosen surface is ready.
            StartPosition=FormStartPosition.Manual;
            Location=new Point(SystemInformation.VirtualScreen.Right+32,wa.Top);
        }
        AddRates(rateMenu.Items);
        AddRates(frameItem.DropDownItems);
        tray.ContextMenuStrip.Items.Add(new ToolStripSeparator());
        MenuItemFor("Exit Smoke with Me",Close);
        tray.DoubleClick+=delegate{WindowMode();};
        tray.Visible=!test;
        view.Dock=DockStyle.Fill;view.DefaultBackgroundColor=BackColor;
        Controls.Add(view);Controls.Add(bar);
        brand=new Label{Text="   Loading...",Dock=DockStyle.Fill,TextAlign=ContentAlignment.MiddleLeft,
          Font=new Font("Segoe UI",10f,FontStyle.Bold),ForeColor=Color.FromArgb(255,214,177)};
        bar.Controls.Add(brand);
        brand.MouseDown+=delegate(object sender,MouseEventArgs e){
            if(e.Button==MouseButtons.Left){Shell.ReleaseCapture();Shell.SendMessage(Handle,0xa1,(IntPtr)2,IntPtr.Zero);}
        };
        rateButton=ActionButton("",106,ShowRates,false);
        audioButton=ActionButton("Mute",80,Mute,false);
        pauseButton=ActionButton("Pause",84,Pause,false);
        ActionButton("Mini   F9",90,MiniMode,false);
        ActionButton("Set as Wallpaper",150,DesktopMode,true);
        ApplyRate();
        bar.Resize+=delegate{RefreshBrand();};
        FitToolbar();
        poll.Tick+=delegate{ReadPointer();};
        checks.Tick+=delegate{
            if(Shell.Attached&&(!Shell.IsWindow(Shell.Parent)||Shell.GetParent(Handle)!=Shell.Parent||
                 (Bounds.Size!=Shell.Area.Size&&!Shell.Layout(Handle)))){WindowMode();return;}
            UpdatePause();
            if(!ready&&++health>35)Fail("The scene did not start. Check WebView2 and your graphics driver.");
        };
        Resize+=delegate{if(ready)UpdatePause();};
        Shown+=async delegate{
            try{
                normal=Bounds;
                if(restoring)await RestoreMode();
                if(closing)return;
                checks.Start();await LoadScene();
            }catch(Exception ex){if(!closing)Fail(ex.ToString());}
        };
        FormClosing+=delegate{
            // The desktop window becomes a normal top-level window during cleanup.
            // Persist the chosen mode before detaching, never the cleanup state.
            if(ready&&Result==0&&!restoring)SaveOptions();
            closing=true;poll.Stop();checks.Stop();tray.Visible=false;
            if(Shell.Attached)Shell.Detach(Handle);
            view.Dispose();tray.Dispose();rateMenu.Dispose();poll.Dispose();checks.Dispose();
        };
    }
    void Log(string message){
        if(test)File.AppendAllText(Path.Combine(testDir,"run.txt"),message+Environment.NewLine);
    }
    void Fail(string message){
        if(closing)return;
        Result=2;Log("FAIL "+message);checks.Stop();
        if(!test)MessageBox.Show("Unable to start. Check that all app files and Microsoft Edge WebView2 Runtime are installed.\n\n"+message,"Smoke with Me",MessageBoxButtons.OK,MessageBoxIcon.Warning);
        BeginInvoke((Action)Close);
    }
    async Task LoadScene(){
        try{
            if(!File.Exists(Scene))throw new FileNotFoundException("Missing balcony.html");
            string profile=test?Path.Combine(testDir,"profile"):Path.Combine(Data,"WebView2");
            var options=new CoreWebView2EnvironmentOptions("--autoplay-policy=no-user-gesture-required");
            var env=await CoreWebView2Environment.CreateAsync(null,profile,options);
            Log("WebView2 "+env.BrowserVersionString);
            await view.EnsureCoreWebView2Async(env);
            core=view.CoreWebView2;core.IsMuted=test;
            core.Settings.AreDevToolsEnabled=false;core.Settings.AreDefaultContextMenusEnabled=false;
            core.Settings.IsStatusBarEnabled=false;core.Settings.IsZoomControlEnabled=false;
            core.Settings.AreBrowserAcceleratorKeysEnabled=false;
            core.Settings.IsPinchZoomEnabled=false;
            url=new Uri(Scene).AbsoluteUri;
            core.NavigationStarting+=delegate(object sender,CoreWebView2NavigationStartingEventArgs e){
                if(!String.Equals(new Uri(e.Uri).LocalPath,Scene,StringComparison.OrdinalIgnoreCase)||!new Uri(e.Uri).IsFile)e.Cancel=true;
            };
            core.NewWindowRequested+=delegate(object sender,CoreWebView2NewWindowRequestedEventArgs e){e.Handled=true;};
            core.PermissionRequested+=delegate(object sender,CoreWebView2PermissionRequestedEventArgs e){e.State=CoreWebView2PermissionState.Deny;};
            core.ProcessFailed+=delegate(object sender,CoreWebView2ProcessFailedEventArgs e){
                if(e.ProcessFailedKind==CoreWebView2ProcessFailedKind.BrowserProcessExited||e.ProcessFailedKind==CoreWebView2ProcessFailedKind.RenderProcessExited)Fail(e.ProcessFailedKind.ToString());
            };
            core.WebMessageReceived+=MessageFromScene;
            await core.AddScriptToExecuteOnDocumentCreatedAsync(File.ReadAllText(Path.Combine(Root,"bridge.js")));
            core.Navigate(url);
        }catch(Exception ex){Fail(ex.ToString());}
    }
    async void MessageFromScene(object sender,CoreWebView2WebMessageReceivedEventArgs e){
        try{
            string msg=e.TryGetWebMessageAsString();
            if(msg.StartsWith("error:")){Fail(msg);return;}
            if(msg=="ready"&&!ready){
                ready=true;RefreshBrand();
                muted=await core.ExecuteScriptAsync("!enabled")=="true";AudioLabels();ApplyRate();UpdatePause();
                Post("mode "+CurrentMode);
                if(Shell.Attached&&!test)poll.Start();
                if(test&&!runningTest){
                    runningTest=true;
                    if(testStep!=null)await TestRestart();else await TestRun();
                }
            }else if(msg=="audio-on"||msg=="audio-off"){muted=msg=="audio-off";AudioLabels();}
            else if(msg=="window")WindowMode();
            else if(msg=="mini")MiniMode();
            else if(msg=="pause")Pause();
        }catch(Exception ex){if(!closing)Fail(ex.ToString());}
    }
    void Post(string text){if(ready&&!closing)core.PostWebMessageAsString(text);}
    string CurrentMode {get{return Shell.Attached?"desktop":mini?"mini":"window";}}
    static string ReadMode(string[] options){
        if(Array.IndexOf(options,"mode=desktop")>=0)return "desktop";
        if(Array.IndexOf(options,"mode=mini")>=0)return "mini";
        return "window";
    }
    void RememberMode(){
        if(restoring||closing)return;
        lastMode=CurrentMode;
        SaveOptions();
    }
    void RefreshStartup(){
        try{startupItem.Checked=startup.Enabled;}
        catch{startupItem.Checked=false;}
    }
    void ToggleStartup(){
        try{
            bool enable=!startup.Enabled;
            startup.Set(enable);
            startupItem.Checked=enable;
            if(!test)tray.ShowBalloonTip(2600,"Smoke with Me",enable?
               "Smoke with Me will start when you sign in.":"Start with Windows is off.",ToolTipIcon.Info);
        }catch(Exception ex){
            RefreshStartup();
            if(test)throw;
            MessageBox.Show("Could not change Start with Windows.\n\n"+ex.Message,"Smoke with Me",MessageBoxButtons.OK,MessageBoxIcon.Warning);
        }
    }
    async Task RestoreMode(){
        var area=Screen.PrimaryScreen.WorkingArea;
        var centered=new Rectangle(area.Left+(area.Width-Width)/2,area.Top+(area.Height-Height)/2,Width,Height);
        normal=centered;
        if(lastMode=="mini"){
            MiniMode();normal=centered;
        }else{
            MinimumSize=Size.Empty;bar.Visible=false;FormBorderStyle=FormBorderStyle.None;
            // Explorer may expose Progman before its icon and wallpaper layers exist.
            for(int attempt=0;attempt<12;attempt++){
                if(closing||!restoring)return;
                if(Shell.Attach(Handle)){
                    desktopItem.Checked=true;Log("startup attached "+Shell.Description);
                    break;
                }
                if(attempt<11)await Task.Delay(1000);
            }
            if(!Shell.Attached){
                NormalFrame();
                if(!test)tray.ShowBalloonTip(4000,"Smoke with Me","Desktop unavailable. Opened in window mode.",ToolTipIcon.Warning);
            }
        }
        restoring=false;
    }
    static int ReadCap(string[] options){
        foreach(int hz in Rates)if(Array.IndexOf(options,"limit="+hz)>=0)return hz;
        // v0.1 wrote 30 for any non-power-saver configuration.
        return Array.IndexOf(options,"fps=15")>=0?15:60;
    }
    void SaveOptions(){
        try{
            Directory.CreateDirectory(test?testDir:Data);
            string tmp=OptionsFile+".tmp";
            File.WriteAllLines(tmp,new[]{autoItem.Checked?"autoPause=on":"autoPause=off",
              inputItem.Checked?"mouse=on":"mouse=off","limit="+cap,"mode="+lastMode});
            if(File.Exists(OptionsFile))File.Replace(tmp,OptionsFile,null);
            else File.Move(tmp,OptionsFile);
        }catch(Exception){tray.ShowBalloonTip(3000,"Smoke with Me","Settings could not be saved. Changes apply to this session only.",ToolTipIcon.Info);}
    }
    void RefreshBrand(){
        brand.Text=ready?(brand.Width<215?"   SWM":"   smoke with me"):"   Loading...";
    }
    void FitToolbar(){
        int buttons=0;
        foreach(Control control in bar.Controls){
            var button=control as Button;
            if(button==null)continue;
            string label=button==pauseButton?"Resume":button==audioButton?"Unmute":button==rateButton?"120 FPS  ▾":button.Text;
            button.Width=Math.Max(button.Width,TextRenderer.MeasureText(label,Font).Width+18);
            buttons+=button.Width;
        }
        bar.Height=Math.Max(44,Font.Height+16);
        MinimumSize=new Size(Math.Max(640,buttons+118),410);
        RefreshBrand();
    }
    void AddRates(ToolStripItemCollection list){
        foreach(int value in Rates){
            int hz=value;
            string label=hz==0?"Match display":hz==15?"15 FPS  ·  Power saver":hz+" FPS";
            var option=new ToolStripMenuItem(label){Tag=hz};
            option.Click+=delegate{cap=hz;ApplyRate();SaveOptions();};
            list.Add(option);
        }
    }
    void ShowRates(){rateMenu.Show(rateButton,new Point(0,rateButton.Height));}
    void ApplyRate(){
        foreach(var items in new[]{rateMenu.Items,frameItem.DropDownItems})
            foreach(ToolStripMenuItem item in items)item.Checked=(int)item.Tag==cap;
        rateButton.Text=(cap==0?"Display":cap+" FPS")+"  ▾";
        frameItem.Text="Frame rate   ·   "+(cap==0?"Match display":cap+" FPS");
        poll.Interval=cap==15?25:cap==30?16:10;
        Post("fps "+cap);
    }
    void AudioLabels(){audioButton.Text=audioItem.Text=muted?"Unmute":"Mute";}
    void Mute(){if(!ready)return;muted=!muted;Post(muted?"mute 1":"mute 0");AudioLabels();}
    void Pause(){paused=!paused;pauseButton.Text=pauseItem.Text=paused?"Resume":"Pause";UpdatePause();}
    void UpdatePause(){
        if(!ready||closing)return;
        bool suspend=paused||WindowState==FormWindowState.Minimized||(!test&&autoItem.Checked&&Shell.Covered(Handle));
        if(suspend==blocked)return;
        blocked=suspend;LeaveDesktop();Post(blocked?"pause 1":"pause 0");core.IsMuted=test||blocked;
    }
    void NormalFrame(){
        poll.Stop();LeaveDesktop();
        if(Shell.Attached)Shell.Detach(Handle);
        mini=false;TopMost=false;WindowState=FormWindowState.Normal;
        Text="Smoke with Me  |  Desktop Preview 0.3.1";
        FormBorderStyle=FormBorderStyle.Sizable;FitToolbar();
        bar.Visible=true;desktopItem.Checked=false;
        if(!Screen.FromRectangle(normal).WorkingArea.IntersectsWith(normal))normal.Location=Screen.PrimaryScreen.WorkingArea.Location;
        Bounds=normal;Post("mode window");PerformLayout();UpdatePause();
    }
    void WindowMode(){
        bool pending=restoring;
        restoring=false;
        if(pending||mini||Shell.Attached)NormalFrame();
        else if(WindowState==FormWindowState.Minimized)WindowState=FormWindowState.Normal;
        RememberMode();Show();Activate();view.Focus();
    }
    void StoreBounds(){
        if(Shell.Attached||mini)NormalFrame();
        WindowState=FormWindowState.Normal;normal=Bounds;
        MinimumSize=Size.Empty;bar.Visible=false;
    }
    void MiniMode(){
        if(restoring&&lastMode!="mini")WindowMode();
        if(mini){WindowMode();return;}
        StoreBounds();mini=true;TopMost=true;
        FormBorderStyle=FormBorderStyle.SizableToolWindow;
        var r=Screen.FromRectangle(normal).WorkingArea;
        int w=Math.Min(512,r.Width/2);ClientSize=new Size(w,w*9/16);
        Location=new Point(r.Right-Width-20,r.Bottom-Height-20);
        Text="Smoke with Me   ·   F8 to return";Post("mode mini");RememberMode();
        if(!restoring)view.Focus();
    }
    void DesktopMode(){
        if(!ready||Shell.Attached)return;
        StoreBounds();FormBorderStyle=FormBorderStyle.None;
        if(!Shell.Attach(Handle)){
            NormalFrame();
            if(!test)MessageBox.Show("No compatible desktop layer was found. Window mode has been restored.","Smoke with Me");
            return;
        }
        desktopItem.Checked=true;Post("mode desktop");RememberMode();UpdatePause();
        if(!test){poll.Start();tray.ShowBalloonTip(3500,"Wallpaper mode is on","Double-click the tray cat to return to window mode. Right-click to pause or exit.",ToolTipIcon.Info);}
    }
    void LeaveDesktop(){if(over)Post("leave");over=false;holding=false;}
    void ReadPointer(){
        if(!Shell.Attached||!inputItem.Checked||blocked){LeaveDesktop();return;}
        Point p=Cursor.Position;
        bool pressed=Shell.LeftDown;
        if(!Shell.OnDesktop(p)){ignorePress=pressed;LeaveDesktop();return;}
        if(ignorePress){ignorePress=pressed;return;}
        if(pressed){
            if(!holding){down=p;holding=true;}
            if(Math.Abs(p.X-down.X)>6||Math.Abs(p.Y-down.Y)>6)down=new Point(-10000,-10000);
            return;
        }
        bool click=holding&&Math.Abs(p.X-down.X)<=6&&Math.Abs(p.Y-down.Y)<=6&&Shell.EmptySpace(p);
        holding=false;
        if(!click&&over&&p==prev)return;
        over=true;prev=p;
        var r=Shell.Area;
        Post(String.Format(CultureInfo.InvariantCulture,"{0} {1:F7} {2:F7}",click?"click":"move",(p.X-r.Left)/(double)r.Width,(p.Y-r.Top)/(double)r.Height));
    }
    async Task Snapshot(string name){
        using(var file=File.Create(Path.Combine(testDir,name+".png")))await core.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,file);
    }
    async Task Require(string expr){
        string value=await core.ExecuteScriptAsync(expr);
        Log(expr+" => "+value);
        if(value!="true")throw new InvalidOperationException(expr+" failed");
    }
    async Task Measure(string title){
        await Task.Delay(440);
        await core.ExecuteScriptAsync(@"(()=>{
           const original=render;
           window.framesMeasured=[];
           window.sampleStart=performance.now();
           render=function(){
               original();
               framesMeasured.push(performance.now());
           };
           window.stopSample=()=>{
               render=original;
               const duration=performance.now()-sampleStart;
               const intervals=framesMeasured.slice(1).map((t,i)=>t-framesMeasured[i]).sort((a,b)=>a-b);
               return {frames:framesMeasured.length,ms:Math.round(duration),fps:Math.round(framesMeasured.length*10000/duration)/10,p95:Math.round(intervals[Math.floor(intervals.length*.95)]),hzTarget:desktopStats.rate};
           }
        })()");
        await Task.Delay(2750);
        Log(title+" "+await core.ExecuteScriptAsync("stopSample()"));
    }
    async Task TestRestart(){
        await Task.Delay(650);
        string[] mode=testStep.Split('=');
        if(mode.Length!=3||CurrentMode!=mode[1])throw new Exception("Unexpected starting mode: "+CurrentMode);
        Log("restored "+CurrentMode+" "+Bounds);
        await Require("desktopStats.mode==='"+mode[1]+"'&&desktopStats.count>1");
        if(mode[1]=="desktop"&&(Shell.GetParent(Handle)!=Shell.Parent||view.Size!=Shell.Area.Size))
            throw new Exception("Desktop parent or size mismatch");
        if(mode[1]=="mini"&&(!TopMost||bar.Visible))throw new Exception("Mini layout mismatch");
        if(mode[1]=="window"&&mode[2]=="mini"){
            RefreshStartup();if(startupItem.Checked)throw new Exception("Unexpected startup shortcut");
            startupItem.PerformClick();if(!startup.Enabled)throw new Exception("Startup enable failed");
            startupItem.PerformClick();if(startup.Enabled)throw new Exception("Startup disable failed");
            Log("Start with Windows on/off PASS (isolated folder)");
        }
        if(mode[2]=="window")WindowMode();
        else if(mode[2]=="mini"&&!mini)MiniMode();
        else if(mode[2]=="desktop"&&!Shell.Attached)DesktopMode();
        await Task.Delay(450);
        if(CurrentMode!=mode[2]||ReadMode(File.ReadAllLines(OptionsFile))!=mode[2])throw new Exception("Mode write failed");
        Log("exiting "+CurrentMode+" PASS");Close();
    }
    async Task TestRun(){
        await Task.Delay(900);
        Log(await core.ExecuteScriptAsync("[innerWidth,innerHeight,desktopStats,guest.I,detailPaint.sheets.get(5)?.faces.length]"));
        await Require("desktopStats.count>2&&cast.length===6&&savedLooks[4].values.mouthW===94");
        if(ReadCap(new[]{"fps=30"})!=60||ReadCap(new[]{"limit=30"})!=30||ReadCap(new[]{"limit=0"})!=0||ReadCap(new[]{"fps=15"})!=15)throw new Exception("settings migration");
        using(var pic=new Bitmap(bar.Width,bar.Height)){
            bar.DrawToBitmap(pic,bar.ClientRectangle);
            pic.Save(Path.Combine(testDir,"toolbar.png"),System.Drawing.Imaging.ImageFormat.Png);
        }
        if(brand.Width<=0||rateButton.Right>bar.Width)throw new Exception("toolbar layout");
        foreach(ToolStripMenuItem item in rateMenu.Items){
            item.PerformClick();
            if(ReadCap(File.ReadAllLines(OptionsFile))!=(int)item.Tag)throw new Exception("Saved FPS mismatch");
        }
        ((ToolStripMenuItem)frameItem.DropDownItems[2]).PerformClick();
        if(ReadCap(File.ReadAllLines(OptionsFile))!=60)throw new Exception("Tray FPS mismatch");
        Log("FPS selector and saved settings PASS");
        await Measure("window");await Snapshot("window");
        Pause();await Task.Delay(180);await core.ExecuteScriptAsync("window.atPause=desktopStats.count");
        await Task.Delay(240);await Require("desktopStats.paused&&desktopStats.count===atPause");Pause();
        for(int i=0;i<6;i++)Pause();
        await Task.Delay(250);await Require("!desktopStats.paused&&desktopStats.count>atPause");
        ((ToolStripMenuItem)rateMenu.Items[0]).PerformClick();
        await core.ExecuteScriptAsync("window.beforeSlow=desktopStats.count");
        await Task.Delay(1100);
        await Require("desktopStats.rate===15&&desktopStats.count-beforeSlow>4&&desktopStats.count-beforeSlow<22");
        ((ToolStripMenuItem)frameItem.DropDownItems[2]).PerformClick();
        MiniMode();await Task.Delay(490);await Require("desktopStats.mode==='mini'&&desktopStats.count>atPause");
        await Snapshot("mini");WindowMode();await Task.Delay(400);
        Mute();await Task.Delay(160);await Require(muted?"!enabled":"enabled");Mute();
        if(testDesktop){
            DesktopMode();Log("layer "+Shell.Description);
            if(!Shell.Attached)throw new Exception("No desktop host");
            await Task.Delay(800);
            Log("bounds "+Bounds+" client "+view.Size+" expected "+Shell.Area);
            await Require("desktopStats.mode==='desktop'&&innerWidth>700");
            await Measure("desktop");await Snapshot("desktop");
            ((ToolStripMenuItem)frameItem.DropDownItems[4]).PerformClick();
            await Measure("desktop 120");
            ((ToolStripMenuItem)rateMenu.Items[5]).PerformClick();
            await Measure("desktop display");
            ((ToolStripMenuItem)rateMenu.Items[2]).PerformClick();
        }else Post("mode desktop");
        string head=await core.ExecuteScriptAsync("(()=>{let q=guest.resident.joints.head.getWorldPosition(vec()).project(cam);return [(1+q.x)/2,(1-q.y)/2].join(' ')})()");
        Post("click "+head.Trim('"'));await Task.Delay(250);await Require("pet.patting===guest");
        Post("leave");await Task.Delay(180);await Require("!pet.patting");
        string xy=await core.ExecuteScriptAsync("(()=>{let q=phone.position.clone().project(cam);return [(1+q.x)/2,(1-q.y)/2].join(' ')})()");
        Post("click "+xy.Trim('"'));
        await Task.Delay(2250);await Require("handset.active&&handset.visible");
        await Snapshot("phone");
        string contacts=await core.ExecuteScriptAsync("(()=>{let b=document.getElementById('contacts').getBoundingClientRect();return [(b.x+b.width/2)/innerWidth,(b.y+b.height/2)/innerHeight].join(' ')})()");
        Post("click "+contacts.Trim('"'));await Task.Delay(460);
        await Require("!document.getElementById('pairPanel').hidden");
        if(testDesktop)WindowMode();else Post("mode window");
        await Task.Delay(500);await Require("desktopStats.mode==='window'");
        Log("restored: "+Bounds+"; parent="+Shell.GetParent(Handle));
        Log("PASS");Close();
    }
}
