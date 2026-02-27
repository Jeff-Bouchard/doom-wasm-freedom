#!/bin/bash

# DOOM WASM FreeDOOM Setup Script
echo "🎮 Setting up DOOM WASM with FreeDOOM..."

# Check if FreeDOOM files exist
if [ ! -f "freedoom1.wad" ] || [ ! -f "freedoom2.wad" ]; then
    echo "📥 Downloading FreeDOOM 0.13.0..."
    
    # Download FreeDOOM if not present
    if [ ! -f "freedoom-0.13.0.zip" ]; then
        wget https://github.com/freedoom/freedoom/releases/download/v0.13.0/freedoom-0.13.0.zip
    fi
    
    # Extract if needed
    if [ ! -d "freedoom-0.13.0" ]; then
        unzip freedoom-0.13.0.zip
    fi
    
    # Copy WAD files
    cp freedoom-0.13.0/freedoom1.wad .
    cp freedoom-0.13.0/freedoom2.wad .
    
    echo "✅ FreeDOOM assets installed"
else
    echo "✅ FreeDOOM assets already present"
fi

# Ensure compatibility copies exist
cp freedoom1.wad doom1.wad 2>/dev/null || true
cp freedoom2.wad doom2.wad 2>/dev/null || true

# Check file sizes
echo "📊 WAD file sizes:"
ls -lh *.wad | grep -E "(freedoom|doom)[12]\.wad"

# Start web server
echo "🌐 Starting web server on port 8080..."
echo "🎯 Open: http://localhost:8080/index.html"
echo "🛑 Press Ctrl+C to stop server"

# Try different Python versions
if command -v python3 &> /dev/null; then
    python3 -m http.server 8080
elif command -v python &> /dev/null && python -c "import sys; sys.exit(0 if sys.version_info[0] == 3 else 1)"; then
    python -m http.server 8080
elif command -v python &> /dev/null; then
    python -m SimpleHTTPServer 8080
else
    echo "❌ Python not found. Please install Python or use another web server."
    exit 1
fi
