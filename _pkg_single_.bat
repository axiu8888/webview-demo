

pip install pyinstaller

pyinstaller --onefile app_single.py

@REM pyinstaller --onefile -F -w app_single.py

copy .\conf.ini .\dist\
move .\dist\app_single.exe .\dist\webview-demo.exe
