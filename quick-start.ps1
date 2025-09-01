# Quick Start PowerShell Script for Security System
# Starts Frontend + Backend + Fire Detection without dependency installation

Write-Host ""
Write-Host "🔥 Quick Start - Security System" -ForegroundColor Yellow
Write-Host "=================================" -ForegroundColor Yellow
Write-Host ""

$currentDir = Get-Location

# Start Backend
Write-Host "🔧 Starting Backend Server..." -ForegroundColor Cyan
$backendDir = Join-Path $currentDir "backend"
Start-Process -FilePath "powershell" -ArgumentList @(
    "-NoExit",
    "-Command",
    "Set-Location '$backendDir'; npm start"
) -WindowStyle Normal

Start-Sleep -Seconds 3

# Start Fire Detection
Write-Host "🐍 Starting Fire Detection Server..." -ForegroundColor Cyan
$pythonDir = Join-Path $currentDir "Real-Time-Smoke-Fire-Detection-YOLO11"
Start-Process -FilePath "powershell" -ArgumentList @(
    "-NoExit", 
    "-Command",
    "Set-Location '$pythonDir'; python streaming_server.py"
) -WindowStyle Normal

Start-Sleep -Seconds 5

# Start Frontend
Write-Host "⚛️  Starting Frontend..." -ForegroundColor Cyan
Start-Process -FilePath "powershell" -ArgumentList @(
    "-NoExit",
    "-Command", 
    "Set-Location '$currentDir'; npm start"
) -WindowStyle Normal

Write-Host ""
Write-Host "🎉 All services started!" -ForegroundColor Green
Write-Host ""
Write-Host "🌐 Access your applications at:" -ForegroundColor Yellow
Write-Host "  • Frontend: http://localhost:3000" -ForegroundColor White
Write-Host "  • Backend API: http://localhost:5000" -ForegroundColor White
Write-Host "  • Fire Detection: http://localhost:5001" -ForegroundColor White
Write-Host ""

Read-Host "Press Enter to close this window"
