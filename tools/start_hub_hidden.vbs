' Study Hub — start the server hidden (no window), on this computer and the Wi-Fi (same as "--lan").
' Used by the "Study Hub" shortcut in the Windows Startup folder, so the Hub is up after every sign-in.
' If a Study Hub is already running on port 8800, this second copy just stops (the port is claimed exclusively).
' Log: %TEMP%\study-hub.log     To stop starting it at sign-in: delete the "Study Hub" shortcut from the Startup folder
' (Win+R → shell:startup).
Set fso = CreateObject("Scripting.FileSystemObject")
Set sh = CreateObject("WScript.Shell")
repo = fso.GetParentFolderName(fso.GetParentFolderName(WScript.ScriptFullName))
sh.CurrentDirectory = repo
sh.Run "cmd /c set PYTHONUTF8=1&& py -3.10 tools\serve_site.py --lan >> ""%TEMP%\study-hub.log"" 2>&1", 0, False
Set sh = Nothing
