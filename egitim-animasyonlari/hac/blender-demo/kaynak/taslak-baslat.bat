@echo off
rem Taslak: her 2. kare, 960x540, 4 ornek -> hac-demo-taslak.mp4; sonra asil render kaldigi yerden devam
"C:\Program Files\Blender Foundation\Blender 5.1\blender.exe" -b --python "C:\Users\LENOVO~1\hac-demo-calisma\sahne.py" -- taslak 2 960 >> "C:\Users\LENOVO~1\hac-demo-calisma\taslak.log" 2>&1
"C:\Program Files\Blender Foundation\Blender 5.1\blender.exe" -b --python "C:\Users\LENOVO~1\hac-demo-calisma\video_taslak.py" >> "C:\Users\LENOVO~1\hac-demo-calisma\taslak.log" 2>&1
echo TASLAK BITTI >> "C:\Users\LENOVO~1\hac-demo-calisma\taslak.log"
call "C:\Users\LENOVO~1\hac-demo-calisma\render-baslat.bat"
