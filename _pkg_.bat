

pip install pyinstaller

pyinstaller --onefile app.py

@REM pyinstaller --onefile -F -w app.py

copy .\conf.ini .\dist\
move .\dist\app.exe .\dist\webview-demo.exe
