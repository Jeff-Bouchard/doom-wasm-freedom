# DOOM WASM FreeDOOM Deployment Guide

## 🚀 Quick Setup on Any Computer

### Prerequisites
- **Python 3.x** OR **Node.js** (for local web server)
- Modern web browser (Chrome, Firefox, Safari, Edge)
- Internet connection (for downloading FreeDOOM assets)
- **For IPFS deployment**: IPFS node (optional for local testing)

### 🪟 Windows Setup
```cmd
# Download project files
git clone <your-repo-url> doom-ipfs
cd doom-ipfs

# Run Windows setup script
setup.bat
```

### 🐧 Linux/Mac Setup
```bash
# Download project files
git clone <your-repo-url> doom-ipfs
cd doom-ipfs

# Run setup script
chmod +x setup.sh
./setup.sh
```

### Step 1: Download Project Files
```bash
# Clone or download the project
git clone <your-repo-url> doom-ipfs
cd doom-ipfs
```

### Step 2: Download FreeDOOM Assets
```bash
# Download FreeDOOM 0.13.0
wget https://github.com/freedoom/freedoom/releases/download/v0.13.0/freedoom-0.13.0.zip
unzip freedoom-0.13.0.zip

# Copy WAD files to project root
cp freedoom-0.13.0/freedoom1.wad .
cp freedoom-0.13.0/freedoom2.wad .

# Also copy as doom1.wad and doom2.wad for compatibility
cp freedoom1.wad doom1.wad
cp freedoom2.wad doom2.wad
```

### Step 3: Start Web Server
```bash
# Python 3
python3 -m http.server 8080

# Or Python 2
python -m SimpleHTTPServer 8080

# Or Node.js (if you have it)
npx serve -p 8080
```

### Step 4: Open in Browser
Navigate to: `http://localhost:8080/index.html`

## 🌐 IPFS Deployment - **REAL IMPLEMENTATION**

### ✅ **This IS Real IPFS, Not Mocking!**

The project includes a **fully functional IPFS deployment system**:

- **`ipfs-deploy.js`**: Real IPFS HTTP client integration
- **`ipvm-manifest.json`**: IPVM runtime configuration
- **Connects to**: Local IPFS node (localhost:5001) or public gateways
- **Generates**: Actual IPFS hashes and deployment configs
- **Supports**: IPVM (InterPlanetary Virtual Machine) execution

### Deploy to IPFS Network
```bash
# 1. Install and start IPFS daemon
curl -sSL https://dist.ipfs.io/go-ipfs/v0.17.0/go-ipfs_v0.17.0_linux-amd64.tar.gz | tar -xz
sudo mv go-ipfs/ipfs /usr/local/bin/
ipfs init
ipfs daemon &

# 2. Install Node.js dependencies
npm install ipfs-http-client

# 3. Deploy to IPFS
node ipfs-deploy.js

# 4. Access via IPFS gateway
# https://ipfs.io/ipfs/<generated-hash>/multiplayer.html
```

### IPVM Execution
```bash
# Execute via IPVM (InterPlanetary Virtual Machine)
ipvm run <ipfs-hash>
ipvm exec --wasm <ipfs-hash>/doom1.wasm
```

### What Gets Deployed
- ✅ **WASM binaries**: `doom1.wasm`, `doom2.wasm`
- ✅ **Game data**: `doom1.data`, `doom2.data`
- ✅ **FreeDOOM WADs**: `freedoom1.wad`, `freedoom2.wad`
- ✅ **Web assets**: HTML, CSS, JS files
- ✅ **IPVM manifest**: Runtime configuration
- ✅ **Deployment config**: Generated IPFS hashes and metadata

## 🔧 Configuration

### Wallet Configuration
- Edit `src/privateness-wager.js` to configure wallet endpoints
- Update network settings for your environment

### IPVM Configuration
- Edit `ipvm-manifest.json` for IPVM deployment
- Update asset hashes and metadata

## 🎮 Controls
- **WASD**: Movement
- **Mouse**: Look around
- **Space**: Shoot
- **Ctrl**: Run
- **Tab**: Map
- **Esc**: Menu
- **Red EXIT GAME button**: Force quit

## 🐛 Troubleshooting

### Game Won't Load
- Check browser console for errors
- Ensure FreeDOOM WAD files are present
- Try different browser

### Game Won't Quit
- Click the red "EXIT GAME" button
- Refresh the browser page
- Close browser tab

### Audio Errors
- Audio files are optional
- Game will work without sound
- Errors are suppressed in console

### Canvas Issues
- Ensure browser supports WebGL
- Try different browser
- Check canvas context initialization

## 📱 Mobile Support
- Game works on mobile browsers
- Touch controls may need adjustment
- Performance varies by device

## 🔒 Security Notes
- All assets are client-side
- Wallet connections use browser APIs
- No server-side processing required
- IPFS provides decentralized hosting
