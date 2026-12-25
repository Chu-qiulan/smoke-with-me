using System;
using System.IO;
using System.Runtime.InteropServices;
using System.Windows.Forms;

// Only the current user's explicitly requested, identifiable shortcut is managed.
internal sealed class StartupLink {
    const string Name = "Smoke with Me - Desktop.lnk";
    const string Description = "Smoke with Me Desktop - launch at sign-in";
    const string Argument = "--startup";
    readonly string folder;
    public StartupLink(string testFolder) {
        folder = testFolder ?? Environment.GetFolderPath(Environment.SpecialFolder.Startup);
    }
    string Link {
        get {
            if(String.IsNullOrWhiteSpace(folder))throw new IOException("Windows did not provide a Startup folder.");
            return Path.Combine(folder,Name);
        }
    }
    public bool Enabled { get { return Access(null); } }
    public void Set(bool enabled) {
        Access(enabled);
        if(Enabled!=enabled)throw new IOException("Could not verify the startup shortcut.");
    }
    bool Access(bool? wanted) {
        string path=Link;
        bool exists=File.Exists(path);
        if(!exists && wanted!=true)return false;
        dynamic shell=null, shortcut=null;
        try{
            shell=Activator.CreateInstance(Type.GetTypeFromProgID("WScript.Shell",true));
            shortcut=shell.CreateShortcut(path);
            if(exists){
                if(shortcut.Description!=Description || shortcut.Arguments!=Argument ||
                   !String.Equals(Path.GetFileName((string)shortcut.TargetPath),"SmokeWithMe.exe",StringComparison.OrdinalIgnoreCase))
                    throw new IOException("A different shortcut already uses this name. It was left unchanged.");
                if(!wanted.HasValue)return String.Equals((string)shortcut.TargetPath,Application.ExecutablePath,StringComparison.OrdinalIgnoreCase);
                if(!wanted.Value){
                    if(!String.Equals((string)shortcut.TargetPath,Application.ExecutablePath,StringComparison.OrdinalIgnoreCase))
                        throw new IOException("The shortcut belongs to another copy.");
                    File.Delete(path);
                    return false;
                }
            }
            Directory.CreateDirectory(folder);
            shortcut.TargetPath=Application.ExecutablePath;
            shortcut.WorkingDirectory=AppDomain.CurrentDomain.BaseDirectory;
            shortcut.Description=Description;
            shortcut.Arguments=Argument;
            shortcut.IconLocation=Application.ExecutablePath+",0";
            shortcut.Save();
            return true;
        }finally{
            if(shortcut!=null)Marshal.FinalReleaseComObject((object)shortcut);
            if(shell!=null)Marshal.FinalReleaseComObject((object)shell);
        }
    }
}
