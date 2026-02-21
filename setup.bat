@echo off
REM DOOM WASM FreeDOOM Setup Script for Windows
echo 🎮 Setting up DOOM WASM with FreeDOOM on Windows...

REM Check if FreeDOOM files exist
if not exist "freedoom1.wad" (
    echo 📥 FreeDOOM WAD files not found. Please download manually:
    echo.
    echo 1. Go to: https://github.com/freedoom/freedoom/releases/tag/v0.13.0
    echo 2. Download: freedoom-0.13.0.zip
    echo 3. Extract freedoom1.wad and freedoom2.wad to this folder
    echo 4. Run this script again
    echo.
    pause
    exit /b 1
) else (
    echo ✅ FreeDOOM assets found
)

REM Create compatibility copies
copy freedoom1.wad doom1.wad >nul 2>&1
copy freedoom2.wad doom2.wad >nul 2>&1

REM Show file sizes
echo 📊 WAD file sizes:
dir *.wad | findstr /R "doom.*\.wad freedoom.*\.wad"

set PORT=8080
set PORT_PID=

REM Verify port availability before binding
for /f "tokens=5" %%p in ('netstat -ano ^| findstr /R /C:":%PORT% .*LISTENING"') do (
    if not defined PORT_PID set PORT_PID=%%p
)

if defined PORT_PID (
    echo.
    echo ⚠️ Port %PORT% is already in use by PID %PORT_PID%
    tasklist /FI "PID eq %PORT_PID%" | findstr /R "[0-9]" >nul 2>&1
    if %errorlevel% == 0 tasklist /FI "PID eq %PORT_PID%"
    echo.
    choice /C YN /N /M "Kill PID %PORT_PID% and continue? [Y/N]: "
    if errorlevel 2 (
        echo ❌ Aborting. Please free port %PORT% manually and rerun setup.
        pause
        exit /b 1
    )

    taskkill /PID %PORT_PID% /F >nul 2>&1
    if %errorlevel% neq 0 (
        echo ❌ Failed to terminate PID %PORT_PID%. Run as Administrator or free the port manually.
        pause
        exit /b 1
    )

    echo ✅ Freed port %PORT%
)

echo.
echo 🌐 Starting web server...
echo 🎯 Open in browser: http://localhost:8080/index.html
echo 🛑 Press Ctrl+C to stop server
echo.

REM Try different Python versions
python --version >nul 2>&1
if %errorlevel% == 0 (
    python -m http.server 8080
    goto :end
)

python3 --version >nul 2>&1
if %errorlevel% == 0 (
    python3 -m http.server 8080
    goto :end
)

REM Try Node.js if Python not found
node --version >nul 2>&1
if %errorlevel% == 0 (
    echo Using Node.js server...
    npx serve -p 8080
    goto :end
)

echo ❌ Neither Python nor Node.js found!
echo Please install one of the following:
echo - Python: https://python.org/downloads/
echo - Node.js: https://nodejs.org/
pause

:end
