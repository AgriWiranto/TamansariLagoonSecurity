# Security System Full Stack Launcher
# PowerShell script to start Frontend + Backend + Fire Detection System

param(
    [switch]$SkipDependencies,
    [switch]$Verbose
)

function Write-Header {
    Write-Host ""
    Write-Host "================================================================" -ForegroundColor Cyan
    Write-Host " 🔥 SECURITY SYSTEM - FULL STACK LAUNCHER" -ForegroundColor Yellow
    Write-Host " Starting Frontend + Backend + Fire Detection System" -ForegroundColor Yellow  
    Write-Host "================================================================" -ForegroundColor Cyan
    Write-Host ""
}

function Write-StatusMessage {
    param([string]$Message, [string]$Status = "Info")
    
    $color = switch ($Status) {
        "Success" { "Green" }
        "Error" { "Red" }
        "Warning" { "Yellow" }
        default { "White" }
    }
    
    Write-Host "   $Message" -ForegroundColor $color
}

function Test-Command {
    param([string]$Command)
    
    try {
        & $Command --version | Out-Null
        return $true
    }
    catch {
        return $false
    }
}

function Start-ServiceInNewWindow {
    param(
        [string]$Title,
        [string]$WorkingDirectory,
        [string]$Command,
        [string]$Arguments = ""
    )
    
    $fullCommand = if ($Arguments) { "$Command $Arguments" } else { $Command }
    
    Start-Process -FilePath "powershell" -ArgumentList @(
        "-NoExit",
        "-Command",
        "Set-Location '$WorkingDirectory'; $fullCommand"
    ) -WindowStyle Normal
    
    Write-StatusMessage "$Title started in new window" "Success"
}

# Main execution
try {
    Write-Header
    
    Write-Host "📋 System Components:" -ForegroundColor Cyan
    Write-StatusMessage "• React Frontend (Port 3000)"
    Write-StatusMessage "• Node.js Backend API (Port 5000)"
    Write-StatusMessage "• Python Fire Detection Streaming Server (Port 5001)"
    Write-Host ""
    
    # Check prerequisites
    Write-Host "🔍 Checking prerequisites..." -ForegroundColor Cyan
    
    Write-Host "   [1/3] Checking Node.js..."
    if (-not (Test-Command "node")) {
        Write-StatusMessage "❌ Node.js is not installed or not in PATH" "Error"
        Write-StatusMessage "Please install Node.js from https://nodejs.org/" "Error"
        Read-Host "Press Enter to exit"
        exit 1
    }
    Write-StatusMessage "✅ Node.js detected" "Success"
    
    Write-Host "   [2/3] Checking Python..."
    if (-not (Test-Command "python")) {
        Write-StatusMessage "❌ Python is not installed or not in PATH" "Error"
        Write-StatusMessage "Please install Python from https://python.org/" "Error"
        Read-Host "Press Enter to exit"
        exit 1
    }
    Write-StatusMessage "✅ Python detected" "Success"
    
    Write-Host "   [3/3] Checking directories..."
    $requiredDirs = @("backend", "Real-Time-Smoke-Fire-Detection-YOLO11")
    foreach ($dir in $requiredDirs) {
        if (-not (Test-Path $dir)) {
            Write-StatusMessage "❌ Directory '$dir' not found" "Error"
            Read-Host "Press Enter to exit"
            exit 1
        }
    }
    Write-StatusMessage "✅ All required directories found" "Success"
    
    # Install dependencies (unless skipped)
    if (-not $SkipDependencies) {
        Write-Host ""
        Write-Host "🏗️  Installing dependencies..." -ForegroundColor Cyan
        
        Write-Host "   📦 Installing frontend dependencies..."
        npm install --silent
        if ($LASTEXITCODE -ne 0) {
            Write-StatusMessage "❌ Failed to install frontend dependencies" "Error"
            Read-Host "Press Enter to exit"
            exit 1
        }
        Write-StatusMessage "✅ Frontend dependencies installed" "Success"
        
        Write-Host "   📦 Installing backend dependencies..."
        Push-Location "backend"
        npm install --silent
        $backendInstallResult = $LASTEXITCODE
        Pop-Location
        
        if ($backendInstallResult -ne 0) {
            Write-StatusMessage "❌ Failed to install backend dependencies" "Error"
            Read-Host "Press Enter to exit"
            exit 1
        }
        Write-StatusMessage "✅ Backend dependencies installed" "Success"
        
        Write-Host "   📦 Installing Python dependencies..."
        if (Test-Path "Real-Time-Smoke-Fire-Detection-YOLO11/requirements.txt") {
            Push-Location "Real-Time-Smoke-Fire-Detection-YOLO11"
            pip install -r requirements.txt --quiet
            $pythonInstallResult = $LASTEXITCODE
            Pop-Location
            
            if ($pythonInstallResult -ne 0) {
                Write-StatusMessage "❌ Failed to install Python dependencies" "Error"
                Read-Host "Press Enter to exit"
                exit 1
            }
            Write-StatusMessage "✅ Python dependencies installed" "Success"
        } else {
            Write-StatusMessage "⚠️  requirements.txt not found, skipping Python dependencies" "Warning"
        }
    }
    
    # Start services
    Write-Host ""
    Write-Host "🚀 Starting all services..." -ForegroundColor Cyan
    Write-Host ""
    
    # Get current directory
    $currentDir = Get-Location
    
    # Start Backend Server
    Write-StatusMessage "🔧 Starting Backend Server (Port 5000)..."
    $backendDir = Join-Path $currentDir "backend"
    Start-ServiceInNewWindow "Backend Server" $backendDir "npm" "start"
    Start-Sleep -Seconds 3
    
    # Start Python Streaming Server  
    Write-StatusMessage "🐍 Starting Fire Detection Streaming Server (Port 5001)..."
    $pythonDir = Join-Path $currentDir "Real-Time-Smoke-Fire-Detection-YOLO11"
    Start-ServiceInNewWindow "Fire Detection Server" $pythonDir "python" "streaming_server.py"
    Start-Sleep -Seconds 5
    
    # Start Frontend
    Write-StatusMessage "⚛️  Starting React Frontend (Port 3000)..."
    Start-ServiceInNewWindow "React Frontend" $currentDir "npm" "start"
    
    Write-Host ""
    Write-Host "================================================================" -ForegroundColor Green
    Write-Host " 🎉 ALL SERVICES STARTED SUCCESSFULLY!" -ForegroundColor Green
    Write-Host "================================================================" -ForegroundColor Green
    Write-Host ""
    
    Write-Host "🌐 Access Points:" -ForegroundColor Cyan
    Write-StatusMessage "• Frontend Dashboard: http://localhost:3000"
    Write-StatusMessage "• Backend API: http://localhost:5000"
    Write-StatusMessage "• Fire Detection Stream: http://localhost:5001"
    Write-Host ""
    
    Write-Host "📊 Service Status:" -ForegroundColor Cyan
    Write-StatusMessage "• Backend: Starting on port 5000..."
    Write-StatusMessage "• Fire Detection: Starting on port 5001..."
    Write-StatusMessage "• Frontend: Starting on port 3000..."
    Write-Host ""
    
    Write-Host "💡 Tips:" -ForegroundColor Yellow
    Write-StatusMessage "• Wait a few moments for all services to fully initialize"
    Write-StatusMessage "• Check each terminal window for startup messages"
    Write-StatusMessage "• Press Ctrl+C in any terminal to stop that service"
    Write-Host ""
    
    Write-Host "⚠️  To stop all services:" -ForegroundColor Red
    Write-StatusMessage "• Close all terminal windows or press Ctrl+C in each"
    Write-Host ""
    
}
catch {
    Write-Host ""
    Write-Host "❌ An error occurred: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
}
finally {
    Write-Host "Press any key to close this launcher window..."
    $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
}
