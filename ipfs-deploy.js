#!/usr/bin/env node

/**
 * IPFS Deployment Script for DOOM WASM
 * Deploys DOOM WebAssembly to IPFS for decentralized execution
 */

const fs = require('fs');
const path = require('path');
const { create } = require('ipfs-http-client');

class IPFSDoomDeployer {
    constructor() {
        this.ipfs = create({
            host: 'localhost',
            port: 5001,
            protocol: 'http'
        });
        this.manifest = JSON.parse(fs.readFileSync('./ipvm-manifest.json', 'utf8'));
        this.deploymentInfo = {
            timestamp: new Date().toISOString(),
            files: {},
            totalSize: 0,
            rootHash: null
        };

        this.requiredFiles = [
            'index.html',
            'index.css',
            'index.js',
            'doom1.wasm',
            'doom1.js',
            'doom1.data',
            'doom2.wasm',
            'doom2.js',
            'doom2.data',
            'freedoom1.wad',
            'freedoom2.wad',
            'ipvm-manifest.json'
        ];
    }

    ensureRequiredFiles() {
        const missing = this.requiredFiles.filter((file) => !fs.existsSync(file));

        if (missing.length > 0) {
            throw new Error(`Missing required deployment files: ${missing.join(', ')}`);
        }
    }

    async deployFile(filePath) {
        console.log(`📁 Uploading ${filePath}...`);
        
        try {
            const fileBuffer = fs.readFileSync(filePath);
            const result = await this.ipfs.add(fileBuffer, {
                pin: true,
                cidVersion: 1
            });
            
            const fileSize = fileBuffer.length;
            this.deploymentInfo.files[filePath] = {
                hash: result.cid.toString(),
                size: fileSize,
                path: result.path
            };
            
            this.deploymentInfo.totalSize += fileSize;
            
            console.log(`✅ ${filePath} -> ${result.cid.toString()} (${this.formatBytes(fileSize)})`);
            return result;
            
        } catch (error) {
            console.error(`❌ Failed to upload ${filePath}:`, error.message);
            throw error;
        }
    }

    async deployDirectory() {
        console.log('🚀 Starting DOOM WASM deployment to IPFS...\n');

        this.ensureRequiredFiles();
        
        const files = [
            'index.html',
            'index.css', 
            'index.js',
            'doom1.wasm',
            'doom1.js',
            'doom1.data',
            'doom2.wasm',
            'doom2.js', 
            'doom2.data',
            'freedoom1.wad',
            'freedoom2.wad',
            'ipvm-manifest.json'
        ];

        // Upload individual files
        for (const file of files) {
            if (fs.existsSync(file)) {
                await this.deployFile(file);
            }
        }

        // Upload directories
        await this.deployDirectoryRecursive('fonts');
        await this.deployDirectoryRecursive('img');

        // Create and upload the complete application directory
        console.log('\n📦 Creating application bundle...');

        const bundleEntries = [
            { path: 'doom-wasm/', content: '' },
            ...files.filter(f => fs.existsSync(f)).map(file => ({
                path: `doom-wasm/${file}`,
                content: fs.readFileSync(file)
            }))
        ];

        ['fonts', 'img'].forEach((dir) => {
            if (!fs.existsSync(dir)) return;

            this.getAllFiles(dir).forEach((file) => {
                const normalized = file.replace(/\\/g, '/');
                bundleEntries.push({
                    path: `doom-wasm/${normalized}`,
                    content: fs.readFileSync(file)
                });
            });
        });
        
        const directoryResult = await this.ipfs.addAll(bundleEntries, {
            pin: true,
            cidVersion: 1,
            wrapWithDirectory: true
        });

        let rootHash;
        for await (const result of directoryResult) {
            if (result.path === 'doom-wasm') {
                rootHash = result.cid.toString();
                this.deploymentInfo.rootHash = rootHash;
            }
        }

        return rootHash;
    }

    async deployDirectoryRecursive(dirPath) {
        if (!fs.existsSync(dirPath)) return;
        
        console.log(`📂 Uploading directory ${dirPath}...`);
        
        const files = this.getAllFiles(dirPath);
        for (const file of files) {
            await this.deployFile(file);
        }
    }

    getAllFiles(dirPath, arrayOfFiles = []) {
        const files = fs.readdirSync(dirPath);
        
        files.forEach(file => {
            const fullPath = path.join(dirPath, file);
            if (fs.statSync(fullPath).isDirectory()) {
                arrayOfFiles = this.getAllFiles(fullPath, arrayOfFiles);
            } else {
                arrayOfFiles.push(fullPath);
            }
        });
        
        return arrayOfFiles;
    }

    formatBytes(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    async generateIPVMConfig(rootHash) {
        const ipvmConfig = {
            ...this.manifest,
            deployment: {
                ipfs: {
                    rootHash: rootHash,
                    gateway: `https://ipfs.io/ipfs/${rootHash}`,
                    localGateway: `http://localhost:8080/ipfs/${rootHash}`,
                    files: this.deploymentInfo.files
                },
                timestamp: this.deploymentInfo.timestamp,
                totalSize: this.deploymentInfo.totalSize,
                fileCount: Object.keys(this.deploymentInfo.files).length
            },
            execution: {
                ...this.manifest.execution,
                ipfsRoot: rootHash,
                entrypoint: `ipfs://${rootHash}/index.html`
            }
        };

        fs.writeFileSync('ipvm-deployment.json', JSON.stringify(ipvmConfig, null, 2));
        console.log('📋 IPVM deployment config saved to ipvm-deployment.json');
        
        return ipvmConfig;
    }

    writeDeploymentArtifacts(rootHash) {
        const gatewayUrl = `https://ipfs.io/ipfs/${rootHash}`;
        const localGatewayUrl = `http://localhost:8080/ipfs/${rootHash}`;
        const hashFileContent = [
            '# DOOM WASM IPFS Deployment Hash',
            `ROOT_CID=${rootHash}`,
            `IPFS_URL=${gatewayUrl}`,
            `LOCAL_URL=${localGatewayUrl}`,
            `DEPLOYED_AT=${this.deploymentInfo.timestamp}`
        ].join('\n') + '\n';

        fs.writeFileSync('ipfs-hash.txt', hashFileContent, 'utf8');
        fs.writeFileSync('ipfs-deployment.json', JSON.stringify({
            rootCid: rootHash,
            gateway: gatewayUrl,
            localGateway: localGatewayUrl,
            fileCount: Object.keys(this.deploymentInfo.files).length,
            totalSize: this.deploymentInfo.totalSize,
            timestamp: this.deploymentInfo.timestamp
        }, null, 2));
    }

    async deploy() {
        try {
            console.log('🌐 DOOM WASM → IPFS/IPVM Deployment\n');
            
            // Test IPFS connection
            const version = await this.ipfs.version();
            console.log(`📡 Connected to IPFS node: ${version.version}\n`);
            
            // Deploy to IPFS
            const rootHash = await this.deployDirectory();
            
            // Generate IPVM configuration
            await this.generateIPVMConfig(rootHash);
            this.writeDeploymentArtifacts(rootHash);
            
            console.log('\n🎉 Deployment Complete!');
            console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
            console.log(`📦 Root Hash: ${rootHash}`);
            console.log(`🌍 IPFS Gateway: https://ipfs.io/ipfs/${rootHash}`);
            console.log(`🏠 Local Gateway: http://localhost:8080/ipfs/${rootHash}`);
            console.log(`📊 Total Size: ${this.formatBytes(this.deploymentInfo.totalSize)}`);
            console.log(`📁 Files: ${Object.keys(this.deploymentInfo.files).length}`);
            console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
            
            console.log('\n🚀 IPVM Execution Commands:');
            console.log(`ipvm run ${rootHash}`);
            console.log(`ipvm exec --wasm ${rootHash}/doom1.wasm`);
            
            return {
                rootHash,
                gateway: `https://ipfs.io/ipfs/${rootHash}`,
                localGateway: `http://localhost:8080/ipfs/${rootHash}`,
                deploymentInfo: this.deploymentInfo
            };
            
        } catch (error) {
            console.error('❌ Deployment failed:', error.message);
            throw error;
        }
    }
}

// CLI execution
if (require.main === module) {
    const deployer = new IPFSDoomDeployer();
    deployer.deploy().catch(console.error);
}

module.exports = IPFSDoomDeployer;
