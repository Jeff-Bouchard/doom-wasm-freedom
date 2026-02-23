# DOOM WASM FreeDOOM Deployment Guide

This guide is optimized for operators who want one of two outcomes quickly:

1. **Play locally now** (`index.html` launcher).
2. **Publish to IPFS and get a CID** for distribution/IPVM.

---

## 1) Quick decision

| Goal | Use this section | Time |
| --- | --- | --- |
| Local gameplay test | [2) Local play (fast path)](#2-local-play-fast-path) | ~1 minute |
| Generate IPFS CID + artifacts | [3) Publish to IPFS](#3-publish-to-ipfs) | ~3-10 minutes |

---

## 2) Local play (fast path)

### 2.1 Prerequisites

- Browser: Chrome / Firefox / Edge.
- Python 3 **or** Node.js.

### 2.2 Start local server

Use one method:

```bash
# Method A: project helper (Linux/macOS/Git Bash)
./setup.sh
```

```bash
# Method B: Python direct
python3 -m http.server 8080
```

```bash
# Method C: Node static server
npx serve -p 8080
```

### 2.3 Open launcher

Open:

```text
http://localhost:8080/index.html
```

### 2.4 Validate local boot

- Page loads with two tiles: **FreeDOOM Phase 1** and **Phase 2**.
- Clicking a tile requests `doom1.js` or `doom2.js`.
- Loader reaches 100% and canvas becomes active.

---

## 3) Publish to IPFS

### 3.1 Prerequisites (strict)

- Node.js (LTS recommended).
- IPFS/Kubo CLI installed and available in PATH.
- Local IPFS API reachable at `http://127.0.0.1:5001`.

### 3.2 Verify IPFS binary before deploy

In Git Bash:

```bash
which ipfs
ipfs version
```

If `ipfs: command not found`, install Kubo first and re-open terminal so PATH is refreshed.

### 3.3 Start IPFS daemon

```bash
ipfs init
ipfs daemon
```

Keep that terminal open.

### 3.4 Deploy from a second terminal

```bash
cd /h/ness.cx/doom-wasm-freedoom
npm install
node ipfs-deploy.js
```

### 3.5 Deployment outputs

On success, you get:

- Root CID printed in console.
- `ipfs-hash.txt` with:
  - `ROOT_CID=...`
  - `IPFS_URL=...`
  - `LOCAL_URL=...`
- `ipfs-deployment.json` with deployment metadata.
- `ipvm-deployment.json` with IPVM runtime config.

### 3.6 Open published app

Use:

```text
https://ipfs.io/ipfs/<ROOT_CID>/index.html
```

---

## 4) What is included in the IPFS bundle

- `doom1.wasm`, `doom2.wasm`
- `doom1.data`, `doom2.data`
- `freedoom1.wad`, `freedoom2.wad`
- `doom1.js`, `doom2.js`, `index.js`, `index.css`, `index.html`
- `ipvm-manifest.json`
- `fonts/`, `img/`

The deploy script validates required files before upload and fails fast if anything is missing.

---

## 5) Troubleshooting (operator-focused)

### 5.1 `ipfs: command not found`

Root cause: Kubo/IPFS CLI is not installed or not in PATH.

Fix:

1. Install Kubo.
2. Re-open terminal.
3. Re-run:

```bash
which ipfs && ipfs version
```

### 5.2 `ERR_PACKAGE_PATH_NOT_EXPORTED` during `node ipfs-deploy.js`

Root cause: incompatible `ipfs-http-client` resolution.

Fix (already pinned in this repo):

```bash
rm -rf node_modules package-lock.json
npm install
```

Then run:

```bash
node ipfs-deploy.js
```

### 5.3 Local game works but IPFS deploy fails to connect

Check API endpoint health:

```bash
curl http://127.0.0.1:5001/api/v0/version
```

If unavailable, restart daemon and confirm no firewall block on localhost API.

### 5.4 Launcher loads but no game start

- Confirm `doom1.js` / `doom2.js` return HTTP 200 in network tab.
- Confirm `.data` files are served from repo root.
- Confirm browser supports WebGL.

---

## 6) IPVM execution

After obtaining `ROOT_CID`:

```bash
ipvm run <ROOT_CID>
ipvm exec --wasm <ROOT_CID>/doom1.wasm
```

---

## 7) Security notes

- All game assets are client-side static artifacts.
- No server-side state is required for local play.
- IPFS content addressing provides immutable package integrity.
