@echo off
echo 🚀 Starting High-Performance YOLO11 Fire Detection Server...
echo.
echo Optimizations enabled:
echo - Maximum webcam FPS (120)
echo - Adaptive frame skipping
echo - Fast JPEG encoding
echo - Minimal latency queue
echo - Rolling FPS average
echo.

cd /d "C:\Users\agria\OneDrive\Documents\Skripsi\Security\Real-Time-Smoke-Fire-Detection-YOLO11"

echo Checking Python environment...
python --version
echo.

echo Installing/upgrading dependencies...
pip install flask flask-cors opencv-python ultralytics numpy --quiet
echo.

echo 🔥 Launching High-Performance Server...
echo Target FPS: 60+
echo Server URL: http://localhost:5001
echo.

python streaming_server_high_fps.py

pause
