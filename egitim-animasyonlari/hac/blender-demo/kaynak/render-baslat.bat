@echo off
rem Hac demosu: 1) hafif tur: yakin plan modeli gerektirmeyen kareler (az bellek)  2) kalan yakin kareler  3) MP4
"C:\Program Files\Blender Foundation\Blender 5.1\blender.exe" -b --python "C:\Users\LENOVO~1\hac-demo-calisma\sahne.py" -- render_hafif 0 999 >> "C:\Users\LENOVO~1\hac-demo-calisma\render.log" 2>&1
"C:\Program Files\Blender Foundation\Blender 5.1\blender.exe" -b --python "C:\Users\LENOVO~1\hac-demo-calisma\sahne.py" -- render 0 999 >> "C:\Users\LENOVO~1\hac-demo-calisma\render.log" 2>&1
"C:\Program Files\Blender Foundation\Blender 5.1\blender.exe" -b --python "C:\Users\LENOVO~1\hac-demo-calisma\video.py" >> "C:\Users\LENOVO~1\hac-demo-calisma\render.log" 2>&1
echo BITTI >> "C:\Users\LENOVO~1\hac-demo-calisma\render.log"
