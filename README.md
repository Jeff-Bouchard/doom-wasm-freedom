# FreeDOOM WASM for IPFS/IPVM 🌐

**Decentralized FreeDOOM WebAssembly** running on IPFS with IPVM execution layer support - **100% Free and Open Source!**

## 🚀 Overview

This is a **fully functional DOOM WebAssembly implementation** optimized for decentralized execution on:
- **IPFS** (InterPlanetary File System)
- **IPVM** (InterPlanetary Virtual Machine) 
- **P2P networks**
- **Blockchain-based compute grids**

## 🎮 What's Included

### Games
- **FreeDOOM Phase 1** (Complete 4 episodes, 36 levels - 100% FREE!)
- **FreeDOOM Phase 2** (Massive 32-level campaign - 100% FREE!)
- **All content unlocked** - No shareware limitations!
- **Open source assets** with authentic DOOM gameplay

### Technical Stack
- **WebAssembly** compiled from PrBoom engine
- **IPFS-native** resource loading
- **Deterministic execution** for IPVM
- **P2P multiplayer** capability
- **Decentralized storage** of all assets

## 📦 Files Structure

```
doom-ipfs/
├── doom1.wasm          # DOOM 1 WebAssembly binary (1MB)
├── doom1.data          # DOOM 1 game assets (96MB)  
├── doom1.js            # DOOM 1 JavaScript loader
├── doom2.wasm          # DOOM 2 WebAssembly binary (1MB)
├── doom2.data          # DOOM 2 game assets (91MB)
├── doom2.js            # DOOM 2 JavaScript loader
├── index.html          # IPFS-compatible entry point
├── index.js            # Game initialization
├── index.css           # Styling
├── fonts/              # Game fonts
├── img/                # UI images
├── ipvm-manifest.json  # IPVM execution manifest
├── ipfs-deploy.js      # IPFS deployment script
└── package.json        # Node.js dependencies
```

## 🌐 IPFS Deployment

### Prerequisites
```bash
# Install IPFS
curl -sSL https://dist.ipfs.io/go-ipfs/v0.20.0/go-ipfs_v0.20.0_linux-amd64.tar.gz | tar -xz
sudo mv go-ipfs/ipfs /usr/local/bin/
ipfs init

# Start IPFS daemon
ipfs daemon
```

### Deploy to IPFS
```bash
# Install dependencies
npm install

# Deploy to IPFS
npm run deploy
```

### Manual IPFS Upload
```bash
# Add entire directory to IPFS
ipfs add -r .

# Pin for persistence
ipfs pin add <hash>

# Access via gateway
https://ipfs.io/ipfs/<hash>
```

## 🔧 IPVM Execution

### IPVM Manifest
The `ipvm-manifest.json` defines:
- **Runtime**: WebAssembly execution environment
- **Memory**: 128MB initial, 512MB maximum
- **Storage**: Persistent with aggressive caching
- **Network**: P2P and WebRTC support
- **Security**: Sandboxed execution with limited permissions

### Execution Commands
```bash
# Run on IPVM
ipvm run <ipfs-hash>

# Execute specific WASM
ipvm exec --wasm <ipfs-hash>/doom1.wasm

# With custom memory
ipvm run --memory 512MB <ipfs-hash>
```

## 🎯 Features for Decentralized Gaming

### IPFS Integration
- **Content addressing** - Immutable game assets
- **Distributed storage** - No single point of failure  
- **Automatic caching** - Faster loading from peers
- **Version control** - Cryptographic integrity

### IPVM Compatibility
- **Deterministic execution** - Reproducible gameplay
- **Resource limits** - Controlled memory/CPU usage
- **Sandboxed security** - Isolated execution environment
- **P2P networking** - Direct peer connections

### Blockchain Integration
- **Smart contract** deployment possible
- **Token-gated** access control
- **Achievement NFTs** - Provable game completion
- **Decentralized leaderboards** - Immutable high scores

## 🌍 Access Methods

### IPFS Gateways
- **Public**: `https://ipfs.io/ipfs/<hash>`
- **Cloudflare**: `https://cloudflare-ipfs.com/ipfs/<hash>`
- **Local**: `http://localhost:8080/ipfs/<hash>`

### IPFS Native
- **IPFS Desktop**: `ipfs://<hash>`
- **Brave Browser**: Native IPFS support
- **IPFS Companion**: Browser extension

### P2P Networks
- **Direct peer**: Connect via libp2p
- **DHT discovery**: Automatic peer finding
- **WebRTC**: Browser-to-browser connections

## 🔐 Security & Trust

### Content Integrity
- **Cryptographic hashes** verify file integrity
- **Immutable storage** prevents tampering
- **Distributed verification** by network peers

### Execution Safety
- **WASM sandbox** isolates game code
- **Limited permissions** restrict system access
- **Deterministic runtime** ensures consistent behavior

## 🚀 Performance Optimizations

### IPFS Optimizations
- **Chunked files** for efficient distribution
- **Aggressive pinning** for availability
- **Gateway caching** for speed
- **Compression** reduces bandwidth

### WASM Optimizations
- **Streaming compilation** for faster startup
- **Memory management** prevents leaks
- **CPU throttling** for fair resource usage

## 🎮 Gaming on Decentralized Web

### Advantages
- **Censorship resistant** - No central authority
- **Always available** - Distributed across peers
- **Version immutable** - Games never disappear
- **Community owned** - Truly decentralized gaming

### Use Cases
- **Retro game preservation** - Keep classics alive
- **Indie game distribution** - No platform fees
- **Educational gaming** - Immutable learning content
- **Competitive gaming** - Provable fair play

## 🛠️ Development

### Local Testing
```bash
# Serve locally
python3 -m http.server 8080

# Test IPFS mode
ipfs daemon &
ipfs add -r .
```

### Customization
- **Modify manifest** for different IPVM settings
- **Add multiplayer** via WebRTC signaling
- **Integrate blockchain** for token mechanics
- **Create smart contracts** for game logic

## 📊 Network Stats

### File Sizes
- **Total package**: ~190MB
- **WASM binaries**: ~2MB
- **Game assets**: ~187MB
- **Web files**: ~1MB

### Performance
- **Load time**: 10-30s (depending on peers)
- **Memory usage**: 128-512MB
- **CPU usage**: Single core, moderate
- **Network**: P2P, minimal bandwidth after load

## 🤝 Contributing

This decentralized DOOM implementation demonstrates:
- **IPFS application** deployment patterns
- **IPVM execution** environment usage  
- **P2P gaming** architecture
- **Blockchain integration** possibilities

## 📜 License

- **Game engine**: GPL-2.0 (PrBoom/Chocolate Doom)
- **Original DOOM**: © id Software
- **IPFS integration**: MIT License
- **Deployment scripts**: MIT License

## 🔗 Links

- **Original WASM port**: https://github.com/UstymUkhman/webDOOM
- **IPFS**: https://ipfs.io
- **IPVM**: https://github.com/ipvm-wg
- **PrBoom**: http://prboom.sourceforge.net

---

**Experience DOOM on the decentralized web! 🔥**

*No servers, no downtime, no censorship - just pure decentralized gaming.*
