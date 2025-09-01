# High-Performance YOLO11 Fire Detection Configuration

## FPS Optimization Strategies Implemented

### 1. **Webcam Optimizations**
- **FPS Setting**: Increased from 15 to 120 (maximum request)
- **Codec**: MJPEG for faster encoding/decoding
- **Buffer Size**: Reduced to 1 for minimal latency
- **Resolution**: Optimized 640x480 for balance of quality and speed
- **Auto Features**: Disabled auto-exposure and autofocus for consistent performance

### 2. **Frame Processing Optimizations**
- **Adaptive Frame Skipping**: Process every 3rd frame for YOLO detection
- **Continuous Streaming**: All frames streamed regardless of processing
- **Emergency Detection**: Force detection if no detection for 0.5 seconds
- **Queue Management**: Minimal queue size (1) for lowest latency

### 3. **Encoding Optimizations**
- **JPEG Quality**: Reduced to 70 for faster encoding
- **Progressive JPEG**: Enabled for faster transmission
- **Optimize Flag**: Enabled for better compression efficiency
- **Minimal Overlays**: Reduced text overlays for faster processing

### 4. **Performance Monitoring**
- **Rolling FPS Average**: Track last 10 FPS measurements
- **Real-time Stats**: Processed vs skipped frame ratios
- **Dynamic Sleep**: Adaptive timing based on actual processing time
- **Performance Metrics**: Detailed statistics via API endpoints

## Expected Performance Improvements

| Optimization | Expected FPS Gain |
|--------------|-------------------|
| Webcam FPS increase | +200-300% |
| Frame skipping | +100-150% |
| JPEG optimization | +20-30% |
| Queue reduction | +10-20% |
| Dynamic timing | +15-25% |

**Total Expected**: **45-60 FPS** (up from 15-20 FPS)

## Performance Comparison

### Before Optimization
```
- Webcam FPS: 15
- Processing: Every frame
- JPEG Quality: 85
- Queue Size: 2
- Target FPS: ~15-20
```

### After Optimization
```
- Webcam FPS: 120
- Processing: Every 3rd frame
- JPEG Quality: 70
- Queue Size: 1
- Target FPS: 45-60+
```

## Usage Instructions

### 1. Start High-Performance Server
```bash
start-high-fps-yolo.bat
```

### 2. Monitor Performance
- **Video Stream**: http://localhost:5001/video_feed
- **Statistics**: http://localhost:5001/detection_stats
- **Performance Info**: http://localhost:5001/performance_info
- **Health Check**: http://localhost:5001/health

### 3. Performance Metrics Available
- Current FPS
- Average FPS (rolling 10 frames)
- Maximum FPS achieved
- Processing ratio (processed vs skipped frames)
- Detection counts (fire/smoke)
- System status

## Fine-Tuning Parameters

You can adjust these values in `streaming_server_high_fps.py`:

```python
# Webcam FPS (try 60, 120, or higher if supported)
cap.set(cv2.CAP_PROP_FPS, 120)

# Frame skip ratio (1=no skip, 2=every 2nd, 3=every 3rd)
should_detect = (frame_skip_counter % 3 == 0)

# JPEG quality (50-100, lower=faster)
cv2.IMWRITE_JPEG_QUALITY, 70

# Target FPS for timing
target_frame_time = 1.0 / 60  # 60 FPS target
```

## Troubleshooting High FPS

### If FPS is still low:
1. **Check webcam capability**: Some webcams don't support high FPS
2. **Reduce resolution**: Try 320x240 for extreme speed
3. **Increase frame skipping**: Process every 4th or 5th frame
4. **Lower JPEG quality**: Try 50-60 quality
5. **Check CPU usage**: YOLO detection is CPU intensive

### If detection accuracy drops:
1. **Reduce frame skipping**: Process every 2nd frame instead of 3rd
2. **Increase emergency detection frequency**: From 0.5s to 0.3s
3. **Adjust IOU threshold**: Lower from 0.25 to 0.15 for more detections

## System Requirements for High FPS

- **CPU**: Intel i5 8th gen or AMD Ryzen 5 3600+ recommended
- **RAM**: 8GB+ recommended
- **Webcam**: USB 3.0 with MJPEG support for best results
- **Python**: 3.8+ with optimized OpenCV build

## Performance Monitoring Commands

### Check actual webcam FPS:
```python
# Add to capture_frames() function for debugging
actual_fps = cap.get(cv2.CAP_PROP_FPS)
print(f"Actual webcam FPS: {actual_fps}")
```

### Monitor system resources:
```bash
# CPU usage
wmic cpu get loadpercentage /value

# Memory usage
wmic OS get TotalVisibleMemorySize,FreePhysicalMemory /value
```
