/**
 * DOOM WASM Multiplayer Manager with Crypto Wagering
 * P2P WebRTC networking for decentralized deathmatches
 */

class DoomMultiplayer {
    constructor() {
        this.peer = null;
        this.connections = new Map();
        this.gameState = {
            players: new Map(),
            bullets: [],
            items: [],
            gameTime: 0,
            matchId: null,
            wager: null
        };
        this.isHost = false;
        this.playerId = this.generatePlayerId();
        this.wallet = null;
        this.matchContract = null;
        
        // WebRTC configuration for P2P
        this.rtcConfig = {
            iceServers: [
                { urls: 'stun:stun.l.google.com:19302' },
                { urls: 'stun:stun1.l.google.com:19302' },
                { urls: 'turn:openrelay.metered.ca:80', username: 'openrelayproject', credential: 'openrelayproject' }
            ]
        };
        
        this.initPeerJS();
        this.initWallet();
    }
    
    generatePlayerId() {
        return 'doom_' + Math.random().toString(36).substr(2, 9);
    }
    
    async initPeerJS() {
        // Use PeerJS for WebRTC signaling
        const { Peer } = await import('https://unpkg.com/peerjs@1.5.0/dist/peerjs.min.js');
        
        this.peer = new Peer(this.playerId, {
            host: 'peerjs-server.herokuapp.com',
            port: 443,
            path: '/myapp',
            secure: true,
            config: this.rtcConfig
        });
        
        this.peer.on('open', (id) => {
            console.log('🎮 DOOM Multiplayer ready:', id);
            this.updateUI('Connected to P2P network');
        });
        
        this.peer.on('connection', (conn) => {
            this.handleIncomingConnection(conn);
        });
        
        this.peer.on('error', (err) => {
            console.error('PeerJS error:', err);
            this.updateUI('Connection error: ' + err.message);
        });
    }
    
    async initWallet() {
        if (typeof window.ethereum !== 'undefined') {
            this.wallet = window.ethereum;
            
            // Listen for account changes
            this.wallet.on('accountsChanged', (accounts) => {
                this.updateUI('Wallet account changed');
            });
            
            this.updateUI('MetaMask detected');
        } else {
            this.updateUI('Install MetaMask for crypto wagering');
        }
    }
    
    async connectWallet() {
        if (!this.wallet) {
            alert('MetaMask not found!');
            return null;
        }
        
        try {
            const accounts = await this.wallet.request({ 
                method: 'eth_requestAccounts' 
            });
            
            this.updateUI(`Wallet connected: ${accounts[0].substr(0, 8)}...`);
            return accounts[0];
        } catch (error) {
            console.error('Wallet connection failed:', error);
            return null;
        }
    }
    
    async createWageredMatch(wagerAmount) {
        const account = await this.connectWallet();
        if (!account) return;
        
        const matchId = 'match_' + Date.now();
        const wager = {
            amount: wagerAmount,
            currency: 'ETH',
            player1: account,
            player2: null,
            escrow: null
        };
        
        // Create escrow (simplified - in production use smart contract)
        try {
            const tx = await this.wallet.request({
                method: 'eth_sendTransaction',
                params: [{
                    from: account,
                    to: '0x742d35Cc6634C0532925a3b8D4C9db96C4b5Da5e', // Escrow address
                    value: '0x' + (wagerAmount * 1e18).toString(16), // Convert to wei
                    data: '0x' + Buffer.from(matchId).toString('hex')
                }]
            });
            
            wager.escrow = tx;
            this.gameState.wager = wager;
            this.gameState.matchId = matchId;
            
            this.updateUI(`💰 Wagered ${wagerAmount} ETH - Match ID: ${matchId}`);
            this.broadcastGameState();
            
            return matchId;
        } catch (error) {
            console.error('Wager failed:', error);
            this.updateUI('Wager transaction failed');
            return null;
        }
    }
    
    async joinWageredMatch(matchId, wagerAmount) {
        const account = await this.connectWallet();
        if (!account) return;
        
        // Match the wager
        try {
            const tx = await this.wallet.request({
                method: 'eth_sendTransaction',
                params: [{
                    from: account,
                    to: '0x742d35Cc6634C0532925a3b8D4C9db96C4b5Da5e', // Escrow address
                    value: '0x' + (wagerAmount * 1e18).toString(16),
                    data: '0x' + Buffer.from(matchId).toString('hex')
                }]
            });
            
            if (this.gameState.wager) {
                this.gameState.wager.player2 = account;
                this.updateUI(`💰 Joined wagered match: ${wagerAmount} ETH`);
                this.broadcastGameState();
            }
            
            return true;
        } catch (error) {
            console.error('Join wager failed:', error);
            return false;
        }
    }
    
    hostMatch(wagerAmount = 0) {
        this.isHost = true;
        this.gameState.players.set(this.playerId, {
            id: this.playerId,
            x: 100,
            y: 100,
            health: 100,
            frags: 0,
            weapon: 'pistol'
        });
        
        if (wagerAmount > 0) {
            this.createWageredMatch(wagerAmount);
        }
        
        this.updateUI(`🎯 Hosting match - ID: ${this.playerId}`);
        return this.playerId;
    }
    
    async joinMatch(hostId, wagerAmount = 0) {
        if (!this.peer) {
            console.error('Peer not initialized');
            return false;
        }
        
        try {
            const conn = this.peer.connect(hostId);
            
            conn.on('open', () => {
                this.connections.set(hostId, conn);
                this.updateUI(`🔗 Connected to host: ${hostId}`);
                
                // Send join request
                conn.send({
                    type: 'join',
                    playerId: this.playerId,
                    wager: wagerAmount
                });
                
                if (wagerAmount > 0) {
                    this.joinWageredMatch(hostId, wagerAmount);
                }
            });
            
            conn.on('data', (data) => {
                this.handleMessage(data, conn);
            });
            
            conn.on('close', () => {
                this.connections.delete(hostId);
                this.updateUI('Disconnected from host');
            });
            
            return true;
        } catch (error) {
            console.error('Failed to join match:', error);
            return false;
        }
    }
    
    handleIncomingConnection(conn) {
        conn.on('open', () => {
            this.connections.set(conn.peer, conn);
            this.updateUI(`🔗 Player connected: ${conn.peer}`);
        });
        
        conn.on('data', (data) => {
            this.handleMessage(data, conn);
        });
        
        conn.on('close', () => {
            this.connections.delete(conn.peer);
            this.gameState.players.delete(conn.peer);
            this.updateUI(`Player disconnected: ${conn.peer}`);
        });
    }
    
    handleMessage(data, conn) {
        switch (data.type) {
            case 'join':
                if (this.isHost) {
                    // Add player to game
                    this.gameState.players.set(data.playerId, {
                        id: data.playerId,
                        x: 200,
                        y: 200,
                        health: 100,
                        frags: 0,
                        weapon: 'pistol'
                    });
                    
                    // Send current game state
                    conn.send({
                        type: 'gameState',
                        state: this.serializeGameState()
                    });
                    
                    this.updateUI(`Player joined: ${data.playerId}`);
                }
                break;
                
            case 'playerUpdate':
                // Update player position/state
                if (this.gameState.players.has(data.playerId)) {
                    const player = this.gameState.players.get(data.playerId);
                    Object.assign(player, data.update);
                    
                    // Broadcast to other players if host
                    if (this.isHost) {
                        this.broadcastToOthers(data, conn.peer);
                    }
                }
                break;
                
            case 'shoot':
                this.handleShoot(data);
                break;
                
            case 'hit':
                this.handleHit(data);
                break;
                
            case 'gameState':
                this.gameState = this.deserializeGameState(data.state);
                break;
                
            case 'matchEnd':
                this.handleMatchEnd(data);
                break;
        }
    }
    
    handleShoot(data) {
        // Add bullet to game state
        this.gameState.bullets.push({
            id: data.bulletId,
            x: data.x,
            y: data.y,
            dx: data.dx,
            dy: data.dy,
            shooter: data.playerId,
            damage: data.damage
        });
        
        // Broadcast if host
        if (this.isHost) {
            this.broadcastToOthers(data);
        }
    }
    
    handleHit(data) {
        const player = this.gameState.players.get(data.targetId);
        if (player) {
            player.health -= data.damage;
            
            if (player.health <= 0) {
                // Player killed
                const shooter = this.gameState.players.get(data.shooterId);
                if (shooter) {
                    shooter.frags++;
                }
                
                // Respawn player
                player.health = 100;
                player.x = Math.random() * 800;
                player.y = Math.random() * 600;
                
                this.updateUI(`💀 ${data.targetId} killed by ${data.shooterId}`);
                
                // Check win condition
                if (shooter && shooter.frags >= 10) {
                    this.endMatch(data.shooterId);
                }
            }
        }
        
        if (this.isHost) {
            this.broadcastToOthers(data);
        }
    }
    
    async endMatch(winnerId) {
        this.updateUI(`🏆 Match ended! Winner: ${winnerId}`);
        
        // Handle crypto payout
        if (this.gameState.wager && this.gameState.wager.amount > 0) {
            await this.payoutWinner(winnerId);
        }
        
        // Broadcast match end
        this.broadcast({
            type: 'matchEnd',
            winner: winnerId,
            finalState: this.serializeGameState()
        });
    }
    
    async payoutWinner(winnerId) {
        if (!this.gameState.wager) return;
        
        const wager = this.gameState.wager;
        const totalPot = wager.amount * 2;
        const fee = totalPot * 0.025; // 2.5% platform fee
        const payout = totalPot - fee;
        
        try {
            // In production, this would be handled by smart contract
            // For demo, we'll just show the payout
            this.updateUI(`💰 Payout: ${payout} ETH to ${winnerId}`);
            
            // TODO: Implement actual crypto transfer
            // const tx = await this.transferWinnings(winnerId, payout);
            
        } catch (error) {
            console.error('Payout failed:', error);
            this.updateUI('Payout failed - contact support');
        }
    }
    
    updatePlayerPosition(x, y, angle, weapon) {
        if (this.gameState.players.has(this.playerId)) {
            const player = this.gameState.players.get(this.playerId);
            player.x = x;
            player.y = y;
            player.angle = angle;
            player.weapon = weapon;
            
            // Send update to other players
            this.broadcast({
                type: 'playerUpdate',
                playerId: this.playerId,
                update: { x, y, angle, weapon }
            });
        }
    }
    
    shoot(x, y, dx, dy, damage = 25) {
        const bulletId = 'bullet_' + Date.now() + '_' + Math.random();
        
        this.broadcast({
            type: 'shoot',
            bulletId,
            playerId: this.playerId,
            x, y, dx, dy, damage
        });
    }
    
    broadcast(message) {
        this.connections.forEach((conn) => {
            if (conn.open) {
                conn.send(message);
            }
        });
    }
    
    broadcastToOthers(message, excludePeer = null) {
        this.connections.forEach((conn, peerId) => {
            if (conn.open && peerId !== excludePeer) {
                conn.send(message);
            }
        });
    }
    
    broadcastGameState() {
        this.broadcast({
            type: 'gameState',
            state: this.serializeGameState()
        });
    }
    
    serializeGameState() {
        return {
            players: Array.from(this.gameState.players.entries()),
            bullets: this.gameState.bullets,
            items: this.gameState.items,
            gameTime: this.gameState.gameTime,
            matchId: this.gameState.matchId,
            wager: this.gameState.wager
        };
    }
    
    deserializeGameState(state) {
        return {
            players: new Map(state.players),
            bullets: state.bullets || [],
            items: state.items || [],
            gameTime: state.gameTime || 0,
            matchId: state.matchId,
            wager: state.wager
        };
    }
    
    updateUI(message) {
        console.log('🎮 DOOM MP:', message);
        
        // Update UI elements
        const statusEl = document.getElementById('multiplayer-status');
        if (statusEl) {
            statusEl.textContent = message;
        }
        
        // Update player list
        this.updatePlayerList();
    }
    
    updatePlayerList() {
        const listEl = document.getElementById('player-list');
        if (!listEl) return;
        
        listEl.innerHTML = '';
        this.gameState.players.forEach((player, id) => {
            const playerEl = document.createElement('div');
            playerEl.className = 'player-item';
            playerEl.innerHTML = `
                <span class="player-name">${id}</span>
                <span class="player-health">HP: ${player.health}</span>
                <span class="player-frags">Frags: ${player.frags}</span>
            `;
            listEl.appendChild(playerEl);
        });
    }
    
    getConnectionCount() {
        return this.connections.size;
    }
    
    getPlayerId() {
        return this.playerId;
    }
    
    isConnected() {
        return this.peer && this.peer.open;
    }
    
    disconnect() {
        this.connections.forEach((conn) => {
            conn.close();
        });
        this.connections.clear();
        
        if (this.peer) {
            this.peer.destroy();
        }
        
        this.updateUI('Disconnected from multiplayer');
    }
}

// Export for use in DOOM WASM
window.DoomMultiplayer = DoomMultiplayer;
