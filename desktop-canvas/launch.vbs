Set sh = CreateObject("WScript.Shell")
sh.Environment("Process")("ELECTRON_RUN_AS_NODE") = ""
sh.CurrentDirectory = "D:\??????\canvas-desktop"
sh.Run """D:\??????\canvas-desktop\runtime\electron.exe"" --no-sandbox --disable-gpu ""D:\??????\canvas-desktop""", 1, False
