/**
 * Privateness Network Wagering System for DOOM Multiplayer
 * Native blockchain integration for XBTSX.NESS, NCH, EMC, and BTC coins
 */

class PrivatenessWager {
    constructor() {
        this.wallets = {
            ness: null,     // XBTSX.NESS wallet
            nch: null,      // NCH wallet
            emc: null,      // Emercoin wallet
            btc: null       // Bitcoin wallet
        };
        
        this.accounts = {
            ness: null,
            nch: null,
            emc: null,
            btc: null
        };
        
        this.balances = {
            ness: '0.0000',
            nch: '0.0000',
            emc: '0.0000',
            btc: '0.00000000'
        };
        
        this.matches = new Map();
        this.escrowAddresses = {
            ness: 'ness1escrow...', // Privateness Network escrow
            nch: 'nch1escrow...',   // NCH escrow
            emc: 'EMCescrow...',    // Emercoin escrow
            btc: 'bc1escrow...'     // Bitcoin escrow
        };
        
        this.init();
    }
    
    async init() {
        console.log('🏛️ Initializing Privateness Network wagering...');
        await this.detectWallets();
        this.setupEventListeners();
    }
    
    async detectWallets() {
        // Detect Privateness Network NESS wallet
        if (typeof window.nessWallet !== 'undefined') {
            this.wallets.ness = window.nessWallet;
            console.log('🔒 Privateness Network (NESS) wallet detected');
        } else if (typeof window.privateness !== 'undefined' && window.privateness.ness) {
            this.wallets.ness = window.privateness.ness;
            console.log('🔒 Privateness Network (NESS) wallet detected via privateness object');
        }
        
        // Detect NCH wallet
        if (typeof window.nchWallet !== 'undefined') {
            this.wallets.nch = window.nchWallet;
            console.log('💎 NCH wallet detected');
        } else if (typeof window.privateness !== 'undefined' && window.privateness.nch) {
            this.wallets.nch = window.privateness.nch;
            console.log('💎 NCH wallet detected via privateness object');
        }
        
        // Detect Emercoin wallet
        if (typeof window.emercoin !== 'undefined') {
            this.wallets.emc = window.emercoin;
            console.log('🌿 Emercoin wallet detected');
        }
        
        // Detect Bitcoin wallet (multiple providers)
        if (typeof window.bitcoin !== 'undefined') {
            this.wallets.btc = window.bitcoin;
            console.log('₿ Bitcoin wallet detected');
        } else if (typeof window.unisat !== 'undefined') {
            this.wallets.btc = window.unisat;
            console.log('₿ UniSat Bitcoin wallet detected');
        } else if (typeof window.okxwallet !== 'undefined') {
            this.wallets.btc = window.okxwallet.bitcoin;
            console.log('₿ OKX Bitcoin wallet detected');
        }
        
        // For demo purposes, create mock wallets if none detected
        if (!Object.values(this.wallets).some(wallet => wallet !== null)) {
            console.log('⚠️ No wallets detected - creating demo wallets for testing');
            this.createMockWallets();
        }
        
        return Object.values(this.wallets).some(wallet => wallet !== null);
    }
    
    async connectWallet(coin) {
        const wallet = this.wallets[coin];
        if (!wallet) {
            throw new Error(`${coin.toUpperCase()} wallet not found`);
        }
        
        try {
            let account;
            
            switch (coin) {
                case 'ness':
                    account = await wallet.connect();
                    this.accounts.ness = account;
                    console.log(`🔒 NESS wallet connected: ${account}`);
                    break;
                    
                case 'nch':
                    account = await wallet.connect();
                    this.accounts.nch = account;
                    console.log(`💎 NCH wallet connected: ${account}`);
                    break;
                    
                case 'emc':
                    account = await wallet.getAccount();
                    this.accounts.emc = account;
                    console.log(`🌿 EMC wallet connected: ${account}`);
                    break;
                    
                case 'btc':
                    account = await wallet.requestAccounts();
                    this.accounts.btc = account[0];
                    console.log(`₿ BTC wallet connected: ${account[0]}`);
                    break;
            }
            
            await this.updateBalance(coin);
            return account;
            
        } catch (error) {
            console.error(`Failed to connect ${coin.toUpperCase()} wallet:`, error);
            throw error;
        }
    }
    
    async updateBalance(coin) {
        const wallet = this.wallets[coin];
        const account = this.accounts[coin];
        
        if (!wallet || !account) return;
        
        try {
            let balance;
            
            switch (coin) {
                case 'ness':
                    balance = await wallet.getBalance(account);
                    this.balances.ness = (balance / 1e8).toFixed(4); // NESS has 8 decimals
                    break;
                    
                case 'nch':
                    balance = await wallet.getBalance(account);
                    this.balances.nch = (balance / 1e8).toFixed(4); // NCH has 8 decimals
                    break;
                    
                case 'emc':
                    balance = await wallet.getBalance(account);
                    this.balances.emc = (balance / 1e6).toFixed(4); // EMC has 6 decimals
                    break;
                    
                case 'btc':
                    balance = await wallet.getBalance();
                    this.balances.btc = (balance.confirmed / 1e8).toFixed(8); // BTC has 8 decimals
                    break;
            }
            
            console.log(`💰 ${coin.toUpperCase()} balance: ${this.balances[coin]}`);
            
        } catch (error) {
            console.error(`Failed to get ${coin.toUpperCase()} balance:`, error);
        }
    }
    
    async createWager(matchId, amount, coin, opponent = null) {
        if (!this.accounts[coin]) {
            await this.connectWallet(coin);
        }
        
        const wager = {
            id: matchId,
            creator: this.accounts[coin],
            opponent: opponent,
            amount: amount,
            coin: coin.toUpperCase(),
            status: 'pending',
            escrowTx: null,
            createdAt: Date.now(),
            winner: null
        };
        
        try {
            // Send coins to escrow address
            const tx = await this.sendToEscrow(coin, amount, matchId);
            
            wager.escrowTx = tx;
            wager.status = 'escrowed';
            this.matches.set(matchId, wager);
            
            console.log(`💰 Wager created: ${amount} ${coin.toUpperCase()} for match ${matchId}`);
            console.log(`📝 Transaction: ${tx}`);
            
            return wager;
            
        } catch (error) {
            console.error('Failed to create wager:', error);
            throw error;
        }
    }
    
    async joinWager(matchId, amount, coin) {
        if (!this.accounts[coin]) {
            await this.connectWallet(coin);
        }
        
        const existingWager = this.matches.get(matchId);
        if (!existingWager) {
            throw new Error('Wager not found');
        }
        
        if (existingWager.amount !== amount || existingWager.coin !== coin.toUpperCase()) {
            throw new Error(`Wager mismatch. Expected ${existingWager.amount} ${existingWager.coin}`);
        }
        
        try {
            // Send matching coins to escrow
            const tx = await this.sendToEscrow(coin, amount, matchId + '_join');
            
            existingWager.opponent = this.accounts[coin];
            existingWager.status = 'matched';
            existingWager.opponentTx = tx;
            
            console.log(`💰 Joined wager: ${amount} ${coin.toUpperCase()} for match ${matchId}`);
            console.log(`📝 Transaction: ${tx}`);
            
            return existingWager;
            
        } catch (error) {
            console.error('Failed to join wager:', error);
            throw error;
        }
    }
    
    async sendToEscrow(coin, amount, memo) {
        const wallet = this.wallets[coin];
        const escrowAddress = this.escrowAddresses[coin];
        
        try {
            let tx;
            
            switch (coin) {
                case 'ness':
                    tx = await wallet.sendTransaction({
                        to: escrowAddress,
                        amount: amount * 1e8, // Convert to satoshis
                        memo: memo
                    });
                    break;
                    
                case 'nch':
                    tx = await wallet.sendTransaction({
                        to: escrowAddress,
                        amount: amount * 1e8,
                        memo: memo
                    });
                    break;
                    
                case 'emc':
                    tx = await wallet.sendToAddress(escrowAddress, amount, memo);
                    break;
                    
                case 'btc':
                    tx = await wallet.sendBitcoin(escrowAddress, amount * 1e8);
                    break;
            }
            
            return tx;
            
        } catch (error) {
            console.error(`Failed to send ${coin.toUpperCase()} to escrow:`, error);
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
        
        if (winner !== wager.creator && winner !== wager.opponent) {
            throw new Error('Invalid winner');
        }
        
        const totalPot = wager.amount * 2;
        const platformFee = totalPot * 0.025; // 2.5%
        const payout = totalPot - platformFee;
        
        try {
            wager.winner = winner;
            wager.payout = payout;
            wager.status = 'settled';
            wager.settledAt = Date.now();
            
            console.log(`🏆 Match settled! Winner: ${winner}`);
            console.log(`💰 Payout: ${payout} ${wager.coin} (${platformFee} ${wager.coin} fee)`);
            
            // In production, escrow contract would handle payout
            const payoutTx = await this.simulatePayout(winner, payout, wager.coin);
            wager.payoutTx = payoutTx;
            
            return wager;
            
        } catch (error) {
            console.error('Failed to settle wager:', error);
            throw error;
        }
    }
    
    async simulatePayout(winner, amount, coin) {
        // In production, this would be handled by Privateness Network smart contracts
        const mockTx = this.generateTxHash(coin);
        
        console.log(`💸 Simulated payout: ${amount} ${coin} to ${winner}`);
        console.log(`📝 Payout TX: ${mockTx}`);
        
        return mockTx;
    }
    
    generateTxHash(coin) {
        const prefixes = {
            ness: 'ness',
            nch: 'nch',
            emc: 'emc',
            btc: 'btc'
        };
        
        const prefix = prefixes[coin] || 'tx';
        const hash = Array(32).fill(0).map(() => Math.floor(Math.random() * 16).toString(16)).join('');
        
        return `${prefix}:${hash}`;
    }
    
    getSupportedCoins() {
        return [
            { symbol: 'NESS', name: 'Privateness Network', decimals: 8 },
            { symbol: 'NCH', name: 'NCH Coin', decimals: 8 },
            { symbol: 'EMC', name: 'Emercoin', decimals: 6 },
            { symbol: 'BTC', name: 'Bitcoin', decimals: 8 }
        ];
    }
    
    getConnectedWallets() {
        return Object.entries(this.accounts)
            .filter(([coin, account]) => account !== null)
            .map(([coin, account]) => ({
                coin: coin.toUpperCase(),
                account: account,
                balance: this.balances[coin]
            }));
    }
    
    formatAddress(address, coin) {
        if (!address) return '';
        
        // Different address formats for different coins
        switch (coin) {
            case 'btc':
                return `${address.substr(0, 8)}...${address.substr(-6)}`;
            default:
                return `${address.substr(0, 6)}...${address.substr(-4)}`;
        }
    }
    
    createMockWallets() {
        // Create mock wallets for testing when real wallets aren't available
        this.wallets.ness = {
            connect: async () => 'ness1demo' + Math.random().toString(36).substr(2, 8),
            getBalance: async () => Math.floor(Math.random() * 1000) * 1e8,
            sendTransaction: async (params) => this.generateTxHash('ness')
        };
        
        this.wallets.nch = {
            connect: async () => 'nch1demo' + Math.random().toString(36).substr(2, 8),
            getBalance: async () => Math.floor(Math.random() * 500) * 1e8,
            sendTransaction: async (params) => this.generateTxHash('nch')
        };
        
        this.wallets.emc = {
            getAccount: async () => 'EMCdemo' + Math.random().toString(36).substr(2, 8),
            getBalance: async () => Math.floor(Math.random() * 100) * 1e6,
            sendToAddress: async (address, amount, memo) => this.generateTxHash('emc')
        };
        
        this.wallets.btc = {
            requestAccounts: async () => ['bc1demo' + Math.random().toString(36).substr(2, 8)],
            getBalance: async () => ({ confirmed: Math.floor(Math.random() * 10) * 1e8 }),
            sendBitcoin: async (address, amount) => this.generateTxHash('btc')
        };
        
        console.log('🧪 Mock wallets created for testing');
    }
    
    setupEventListeners() {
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
        this.updateWalletStatus();
        this.updateBalances();
    }
    
    updateWalletStatus() {
        const walletEl = document.getElementById('wallet-status');
        if (!walletEl) return;
        
        const connected = this.getConnectedWallets();
        
        if (connected.length > 0) {
            walletEl.innerHTML = connected.map(wallet => `
                <div class="wallet-connected">
                    <span>💰 ${wallet.coin}: ${this.formatAddress(wallet.account, wallet.coin.toLowerCase())}</span>
                    <span class="balance">${wallet.balance} ${wallet.coin}</span>
                </div>
            `).join('');
        } else {
            walletEl.innerHTML = `
                <div class="wallet-buttons">
                    <button type="button" onclick="privateness.connectWallet('ness')">Connect NESS</button>
                    <button type="button" onclick="privateness.connectWallet('nch')">Connect NCH</button>
                    <button type="button" onclick="privateness.connectWallet('emc')">Connect EMC</button>
                    <button type="button" onclick="privateness.connectWallet('btc')">Connect BTC</button>
                </div>
            `;
        }
    }
    
    updateBalances() {
        Object.keys(this.balances).forEach(coin => {
            if (this.accounts[coin]) {
                this.updateBalance(coin);
            }
        });
    }
    
    updateWagerUI(wager) {
        const wagerEl = document.getElementById('current-wager');
        if (wagerEl && wager) {
            wagerEl.innerHTML = `
                <div class="wager-info">
                    <h3>💰 Current Wager</h3>
                    <p>Amount: ${wager.amount} ${wager.coin}</p>
                    <p>Status: ${wager.status}</p>
                    <p>Total Pot: ${wager.amount * 2} ${wager.coin}</p>
                    ${wager.winner ? `<p>🏆 Winner: ${this.formatAddress(wager.winner, wager.coin.toLowerCase())}</p>` : ''}
                </div>
            `;
        }
    }
}

// Global instance
window.privateness = new PrivatenessWager();
