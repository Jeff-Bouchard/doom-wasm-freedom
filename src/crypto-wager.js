/**
 * Crypto Wagering System for DOOM Multiplayer
 * Handles wallet connections, escrow, and payouts
 */

class CryptoWager {
    constructor() {
        this.wallet = null;
        this.account = null;
        this.network = null;
        this.escrowAddress = '0x742d35Cc6634C0532925a3b8D4C9db96C4b5Da5e'; // Demo escrow
        this.matches = new Map();
        
        this.init();
    }
    
    async init() {
        await this.detectWallet();
        this.setupEventListeners();
    }
    
    async detectWallet() {
        if (typeof window.ethereum !== 'undefined') {
            this.wallet = window.ethereum;
            console.log('💰 MetaMask detected');
            
            // Listen for account/network changes
            this.wallet.on('accountsChanged', (accounts) => {
                this.account = accounts[0] || null;
                this.onAccountChange(this.account);
            });
            
            this.wallet.on('chainChanged', (chainId) => {
                this.network = chainId;
                this.onNetworkChange(chainId);
            });
            
            return true;
        } else {
            console.log('❌ No wallet detected');
            return false;
        }
    }
    
    async connectWallet() {
        if (!this.wallet) {
            throw new Error('No wallet found. Install MetaMask!');
        }
        
        try {
            const accounts = await this.wallet.request({
                method: 'eth_requestAccounts'
            });
            
            this.account = accounts[0];
            
            // Get network
            const chainId = await this.wallet.request({
                method: 'eth_chainId'
            });
            this.network = chainId;
            
            console.log(`💰 Wallet connected: ${this.account}`);
            console.log(`🌐 Network: ${this.getNetworkName(chainId)}`);
            
            return this.account;
        } catch (error) {
            console.error('Wallet connection failed:', error);
            throw error;
        }
    }
    
    async getBalance() {
        if (!this.account) return '0';
        
        try {
            const balance = await this.wallet.request({
                method: 'eth_getBalance',
                params: [this.account, 'latest']
            });
            
            // Convert from wei to ETH
            return (parseInt(balance, 16) / 1e18).toFixed(4);
        } catch (error) {
            console.error('Failed to get balance:', error);
            return '0';
        }
    }
    
    async createWager(matchId, amount, opponent = null) {
        if (!this.account) {
            await this.connectWallet();
        }
        
        const wager = {
            id: matchId,
            creator: this.account,
            opponent: opponent,
            amount: amount,
            currency: 'ETH',
            status: 'pending',
            escrowTx: null,
            createdAt: Date.now(),
            winner: null
        };
        
        try {
            // Send ETH to escrow
            const tx = await this.wallet.request({
                method: 'eth_sendTransaction',
                params: [{
                    from: this.account,
                    to: this.escrowAddress,
                    value: '0x' + (amount * 1e18).toString(16), // Convert to wei
                    data: '0x' + Buffer.from(matchId, 'utf8').toString('hex')
                }]
            });
            
            wager.escrowTx = tx;
            wager.status = 'escrowed';
            this.matches.set(matchId, wager);
            
            console.log(`💰 Wager created: ${amount} ETH for match ${matchId}`);
            console.log(`📝 Transaction: ${tx}`);
            
            return wager;
        } catch (error) {
            console.error('Failed to create wager:', error);
            throw error;
        }
    }
    
    async joinWager(matchId, amount) {
        if (!this.account) {
            await this.connectWallet();
        }
        
        const existingWager = this.matches.get(matchId);
        if (!existingWager) {
            throw new Error('Wager not found');
        }
        
        if (existingWager.amount !== amount) {
            throw new Error(`Amount mismatch. Expected ${existingWager.amount} ETH`);
        }
        
        try {
            // Send matching ETH to escrow
            const tx = await this.wallet.request({
                method: 'eth_sendTransaction',
                params: [{
                    from: this.account,
                    to: this.escrowAddress,
                    value: '0x' + (amount * 1e18).toString(16),
                    data: '0x' + Buffer.from(matchId + '_join', 'utf8').toString('hex')
                }]
            });
            
            existingWager.opponent = this.account;
            existingWager.status = 'matched';
            existingWager.opponentTx = tx;
            
            console.log(`💰 Joined wager: ${amount} ETH for match ${matchId}`);
            console.log(`📝 Transaction: ${tx}`);
            
            return existingWager;
        } catch (error) {
            console.error('Failed to join wager:', error);
            throw error;
        }
    }
    
    async settleWager(matchId, winner) {
        const wager = this.matches.get(matchId);
        if (!wager) {
            throw new Error('Wager not found');
        }
        
        if (wager.status !== 'matched') {
            throw new Error('Wager not ready for settlement');
        }
        
        // Verify winner is one of the players
        if (winner !== wager.creator && winner !== wager.opponent) {
            throw new Error('Invalid winner');
        }
        
        const totalPot = wager.amount * 2;
        const platformFee = totalPot * 0.025; // 2.5%
        const payout = totalPot - platformFee;
        
        try {
            // In a real implementation, this would be handled by a smart contract
            // For demo purposes, we'll simulate the payout
            
            wager.winner = winner;
            wager.payout = payout;
            wager.status = 'settled';
            wager.settledAt = Date.now();
            
            console.log(`🏆 Match settled! Winner: ${winner}`);
            console.log(`💰 Payout: ${payout} ETH (${platformFee} ETH fee)`);
            
            // Simulate payout transaction
            const payoutTx = await this.simulatePayout(winner, payout);
            wager.payoutTx = payoutTx;
            
            return wager;
        } catch (error) {
            console.error('Failed to settle wager:', error);
            throw error;
        }
    }
    
    async simulatePayout(winner, amount) {
        // In production, this would be handled by smart contract
        // For demo, we'll just return a mock transaction hash
        const mockTx = '0x' + Array(64).fill(0).map(() => Math.floor(Math.random() * 16).toString(16)).join('');
        
        console.log(`💸 Simulated payout: ${amount} ETH to ${winner}`);
        console.log(`📝 Payout TX: ${mockTx}`);
        
        return mockTx;
    }
    
    getWager(matchId) {
        return this.matches.get(matchId);
    }
    
    getAllWagers() {
        return Array.from(this.matches.values());
    }
    
    getPlayerWagers(playerAddress) {
        return Array.from(this.matches.values()).filter(
            wager => wager.creator === playerAddress || wager.opponent === playerAddress
        );
    }
    
    getNetworkName(chainId) {
        const networks = {
            '0x1': 'Ethereum Mainnet',
            '0x3': 'Ropsten Testnet',
            '0x4': 'Rinkeby Testnet',
            '0x5': 'Goerli Testnet',
            '0x89': 'Polygon Mainnet',
            '0x13881': 'Polygon Mumbai',
            '0xa86a': 'Avalanche Mainnet',
            '0xa869': 'Avalanche Fuji'
        };
        
        return networks[chainId] || `Unknown (${chainId})`;
    }
    
    onAccountChange(account) {
        console.log(`👤 Account changed: ${account}`);
        this.updateUI();
    }
    
    onNetworkChange(chainId) {
        console.log(`🌐 Network changed: ${this.getNetworkName(chainId)}`);
        this.updateUI();
    }
    
    setupEventListeners() {
        // Listen for wager events
        document.addEventListener('wager-created', (event) => {
            this.updateWagerUI(event.detail);
        });
        
        document.addEventListener('wager-joined', (event) => {
            this.updateWagerUI(event.detail);
        });
        
        document.addEventListener('match-ended', (event) => {
            const { matchId, winner } = event.detail;
            this.settleWager(matchId, winner).catch(console.error);
        });
    }
    
    updateUI() {
        // Update wallet status
        const walletEl = document.getElementById('wallet-status');
        if (walletEl) {
            if (this.account) {
                walletEl.innerHTML = `
                    <div class="wallet-connected">
                        <span>💰 ${this.account.substr(0, 8)}...</span>
                        <span>${this.getNetworkName(this.network)}</span>
                    </div>
                `;
            } else {
                walletEl.innerHTML = `
                    <button onclick="cryptoWager.connectWallet()">
                        Connect Wallet
                    </button>
                `;
            }
        }
        
        // Update balance
        this.getBalance().then(balance => {
            const balanceEl = document.getElementById('wallet-balance');
            if (balanceEl) {
                balanceEl.textContent = `${balance} ETH`;
            }
        });
    }
    
    updateWagerUI(wager) {
        const wagerEl = document.getElementById('current-wager');
        if (wagerEl && wager) {
            wagerEl.innerHTML = `
                <div class="wager-info">
                    <h3>💰 Current Wager</h3>
                    <p>Amount: ${wager.amount} ETH</p>
                    <p>Status: ${wager.status}</p>
                    <p>Total Pot: ${wager.amount * 2} ETH</p>
                    ${wager.winner ? `<p>🏆 Winner: ${wager.winner}</p>` : ''}
                </div>
            `;
        }
    }
    
    // Utility methods for UI integration
    formatAddress(address) {
        if (!address) return '';
        return `${address.substr(0, 6)}...${address.substr(-4)}`;
    }
    
    formatAmount(amount) {
        return parseFloat(amount).toFixed(4);
    }
    
    isConnected() {
        return !!this.account;
    }
    
    getAccount() {
        return this.account;
    }
    
    getNetwork() {
        return this.network;
    }
}

// Global instance
window.cryptoWager = new CryptoWager();
