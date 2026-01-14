Set ws = CreateObject("WScript.Shell")
' 切换到指定目录
ws.CurrentDirectory = "C:\Users\demo"
' 执行命令（窗口可见）
ws.Run ".\app.exe", 0, False