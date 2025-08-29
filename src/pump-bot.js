"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PumpFunBot = void 0;
const web3_js_1 = require("@solana/web3.js");
const ws_1 = __importDefault(require("ws"));
const auto_buyer_1 = require("./auto-buyer");
const trade_logger_1 = require("./trade-logger");
const pubkeys_1 = require("./core/pubkeys");
const borsh = __importStar(require("@coral-xyz/borsh"));
const dotenv = __importStar(require("dotenv"));
const createEventSchema = borsh.struct([
    borsh.str('name'),
    borsh.str('symbol'),
    borsh.str('uri'),
    borsh.publicKey('mint'),
    borsh.publicKey('bondingCurve'),
    borsh.publicKey('user'),
]);
const PUMP_FUN_PROGRAM = new web3_js_1.PublicKey('6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P');
dotenv.config();
class PumpFunBot {
    constructor(connection, wallet, config, priorityFeeManager) {
        this.reconnectAttempts = 0;
        this.maxReconnectAttempts = 10;
        this.reconnectDelay = 1000;
        this.isReconnecting = false;
        this.logsSubscriptionId = null;
        this.isActive = false;
        this.seenTokens = new Set();
        this.jobQueue = [];
        this.activeWorkers = 0;
        this.maxConcurrentWorkers = parseInt(process.env.MAX_CONCURRENT_WORKERS || '5');
        this.httpCache = new Map();
        this.defaultTTL = 30000;
        this.connection = connection;
        this.wallet = wallet;
        this.priorityFeeManager = priorityFeeManager;
        this.tradeLogger = new trade_logger_1.TradeLogger();
        console.log(`🏗️ Worker Pool Configuration: ${this.maxConcurrentWorkers} max workers (from ENV: ${process.env.MAX_CONCURRENT_WORKERS || 'undefined'})`);
        this.config = {
            ...auto_buyer_1.AutoBuyer.getDefaultConfig(),
            ...config
        };
        this.autoBuyer = new auto_buyer_1.AutoBuyer(connection, wallet, this.config, priorityFeeManager, this.tradeLogger);
        this.tradeLogger.logWalletInfo(wallet.publicKey.toString(), 0);
        this.stats = {
            tokensDetected: 0,
            buyAttempts: 0,
            successfulBuys: 0,
            totalSpent: 0,
            totalTokens: 0,
            averageExecutionTime: 0,
            uptime: 0,
            startTime: Date.now()
        };
        this.filters = {
            minLiquidity: config?.minLiquidity,
            maxMarketCap: config?.maxMarketCap,
            onlyNewTokens: true,
            maxAgeSeconds: 30
        };
        console.log(`🤖 PumpFunBot initialized`);
        console.log(`   📡 Endpoint: ${connection.rpcEndpoint}`);
        console.log(`   👛 Wallet: ${wallet.publicKey.toString()}`);
        console.log(`   💰 Buy Amount: ${this.config.buyAmountSol} SOL`);
    }
    async extractFromLogs(logs, signature) {
        try {
            console.log(`🔍 Analyzing ${logs.length} log entries for signature: ${signature}`);
            const hasCreateInstruction = logs.some(log => log.includes('Program log: Instruction: Create'));
            if (!hasCreateInstruction) {
                console.log(`⚠️ No Create instruction found in logs`);
                return null;
            }
            console.log(`🔍 Fetching transaction details for real addresses: ${signature}`);
            try {
                const txDetails = await this.connection.getTransaction(signature, {
                    maxSupportedTransactionVersion: 0,
                    commitment: 'confirmed'
                });
                if (!txDetails || !txDetails.transaction) {
                    console.log(`⚠️ Could not fetch transaction details, using fallback method`);
                    return await this.fallbackExtraction(logs, signature);
                }
                const accountKeys = txDetails.transaction.message.staticAccountKeys;
                let realMint = null;
                let bondingCurve = null;
                for (let i = 1; i < Math.min(accountKeys.length, 5); i++) {
                    const account = accountKeys[i];
                    if (account && !account.equals(new web3_js_1.PublicKey('11111111111111111111111111111111'))) {
                        realMint = account;
                        console.log(`🎯 Found real mint address: ${realMint.toString()}`);
                        break;
                    }
                }
                if (accountKeys.length > 2) {
                    bondingCurve = accountKeys[2];
                }
                if (!realMint) {
                    console.log(`⚠️ Could not extract real mint, using fallback`);
                    return await this.fallbackExtraction(logs, signature);
                }
                let name = 'Unknown';
                let symbol = 'UNK';
                for (const log of logs) {
                    if (log.startsWith('Program data: ')) {
                        const dataStr = log.slice('Program data: '.length).trim();
                        try {
                            const dataBuffer = Buffer.from(dataStr, 'base64');
                            const textContent = dataBuffer.toString('utf8', 0, Math.min(200, dataBuffer.length));
                            const matches = textContent.match(/[a-zA-Z][a-zA-Z0-9\s]{2,30}/g);
                            if (matches && matches.length >= 2) {
                                name = matches[0].trim();
                                symbol = matches[1].trim();
                                console.log(`📝 Extracted name: "${name}", symbol: "${symbol}"`);
                            }
                        }
                        catch (e) {
                            continue;
                        }
                    }
                }
                console.log(`✅ Successfully extracted real token info from transaction`);
                console.log(`   🎯 Real Mint: ${realMint.toString()}`);
                console.log(`   🏦 Bonding Curve: ${bondingCurve?.toString() || 'Not found'}`);
                return {
                    mint: realMint,
                    name: name,
                    symbol: symbol,
                    uri: '',
                    bondingCurve: bondingCurve || realMint,
                    creator: new web3_js_1.PublicKey('11111111111111111111111111111111'),
                    createdTimestamp: Date.now(),
                    signature: signature
                };
            }
            catch (txError) {
                console.error(`❌ Error fetching transaction: ${txError}`);
                return await this.fallbackExtraction(logs, signature);
            }
        }
        catch (error) {
            console.error('❌ extractFromLogs error:', error);
            return null;
        }
    }
    async fallbackExtraction(logs, signature) {
        console.log(`🔄 Using fallback extraction method`);
        console.log(`⚠️ Skipping token due to inability to extract real addresses`);
        return null;
    }
    async cachedRequest(key, fetcher, ttl = this.defaultTTL) {
        const now = Date.now();
        const cached = this.httpCache.get(key);
        if (cached && (now - cached.timestamp) < cached.ttl) {
            console.log(`🎯 Cache hit for: ${key}`);
            return cached.data;
        }
        console.log(`🔄 Cache miss, fetching: ${key}`);
        const data = await fetcher();
        this.httpCache.set(key, {
            data,
            timestamp: now,
            ttl
        });
        return data;
    }
    cleanCache() {
        const now = Date.now();
        for (const [key, value] of this.httpCache.entries()) {
            if ((now - value.timestamp) > value.ttl) {
                this.httpCache.delete(key);
            }
        }
    }
    async start() {
        if (this.isActive) {
            console.log('⚠️ Bot is already active');
            return;
        }
        console.log('🚀 Starting PumpFun Sniper Bot...');
        this.isActive = true;
        this.stats.startTime = Date.now();
        await this.connectWebSocket();
        await this.startPumpLogsSubscription();
        this.cleanupInterval = setInterval(() => {
            this.cleanupSeenTokens();
        }, 10 * 60 * 1000);
        this.startStatsLogging();
        console.log('✅ Bot started successfully! Waiting for new tokens...');
    }
    async stop() {
        console.log('🛑 Stopping PumpFun Sniper Bot...');
        this.isActive = false;
        if (this.logsSubscriptionId !== null) {
            try {
                await this.connection.removeOnLogsListener(this.logsSubscriptionId);
                this.logsSubscriptionId = null;
                console.log('🔌 Pump.fun logs subscription stopped');
            }
            catch (error) {
                console.error('❌ Error stopping logs subscription:', error);
            }
        }
        if (this.cleanupInterval) {
            clearInterval(this.cleanupInterval);
            this.cleanupInterval = undefined;
        }
        if (this.ws) {
            this.ws.close();
            this.ws = undefined;
        }
        this.tradeLogger.logSessionSummary();
        this.logFinalStats();
        console.log('✅ Bot stopped successfully');
        console.log(`📝 Detailed trade log saved to: ${this.tradeLogger.getLogFilePath()}`);
        const lastToken = this.tradeLogger.getLastPurchasedToken();
        if (lastToken) {
            console.log(`🪙 Last Purchased Token: ${lastToken}`);
        }
    }
    async connectWebSocket() {
        if (!this.isActive)
            return;
        try {
            console.log('📡 Connecting to PumpPortal WebSocket...');
            this.ws = new ws_1.default('wss://pumpportal.fun/api/data');
            this.ws.on('open', () => {
                console.log('✅ WebSocket connected to PumpPortal');
                this.reconnectAttempts = 0;
                this.reconnectDelay = 1000;
                this.isReconnecting = false;
                if (this.ws) {
                    this.ws.send(JSON.stringify({
                        method: "subscribeNewToken"
                    }));
                    console.log('📊 Subscribed to new token events');
                }
            });
            this.ws.on('message', async (data) => {
                try {
                    const message = JSON.parse(data.toString());
                    await this.handleTokenDetection(message);
                }
                catch (error) {
                    console.error('❌ Error processing WebSocket message:', error);
                }
            });
            this.ws.on('close', (code, reason) => {
                console.log(`📡 WebSocket closed: ${code} - ${reason.toString()}`);
                if (this.isActive && !this.isReconnecting) {
                    this.scheduleReconnect();
                }
            });
            this.ws.on('error', (error) => {
                console.error('❌ WebSocket error:', error);
                if (this.isActive && !this.isReconnecting) {
                    this.scheduleReconnect();
                }
            });
        }
        catch (error) {
            console.error('❌ Failed to connect WebSocket:', error);
            if (this.isActive) {
                this.scheduleReconnect();
            }
        }
    }
    async handleTokenDetection(message) {
        try {
            if (message.txType !== 'create') {
                return;
            }
            if (!message.mint || !message.bondingCurveKey) {
                console.warn('⚠️ Skipping token - missing required fields:', { mint: message.mint, bondingCurve: message.bondingCurveKey });
                return;
            }
            this.stats.tokensDetected++;
            let mint;
            try {
                mint = new web3_js_1.PublicKey(message.mint);
            }
            catch (error) {
                console.warn('⚠️ Skipping token - invalid mint address:', message.mint);
                return;
            }
            const mintStr = mint.toString();
            const currentTime = Date.now();
            let tokenCreatedTime;
            let secondsSinceCreation;
            if (message.createdTimestamp && !isNaN(message.createdTimestamp) && message.createdTimestamp > 0) {
                tokenCreatedTime = message.createdTimestamp * 1000;
                const timeSinceCreation = currentTime - tokenCreatedTime;
                secondsSinceCreation = Math.floor(timeSinceCreation / 1000);
                if (secondsSinceCreation < 0) {
                    secondsSinceCreation = 0;
                }
            }
            else {
                tokenCreatedTime = currentTime;
                secondsSinceCreation = 0;
                console.log(`Warning: Invalid createdTimestamp, treating as fresh token`);
            }
            console.log(`\nNEW TOKEN DETECTED: ${mintStr}`);
            console.log(`   Name: ${message.name || 'Unknown'}`);
            console.log(`   Symbol: ${message.symbol || 'Unknown'}`);
            console.log(`   Market Cap: ${message.marketCapSol} SOL`);
            console.log(`   Created: ${secondsSinceCreation}s ago`);
            if (this.seenTokens.has(mintStr)) {
                return;
            }
            this.seenTokens.add(mintStr);
            if (secondsSinceCreation > this.filters.maxAgeSeconds) {
                console.log(`Token too old: ${secondsSinceCreation}s (max: ${this.filters.maxAgeSeconds}s)`);
                return;
            }
            if (this.filters.maxMarketCap) {
                const marketCap = parseFloat(message.marketCapSol);
                if (marketCap > this.filters.maxMarketCap) {
                    console.log(`Market cap too high: ${marketCap} SOL (max: ${this.filters.maxMarketCap})`);
                    return;
                }
            }
            const tokenInfo = {
                mint: mint,
                name: message.name || 'Unknown',
                symbol: message.symbol || 'Unknown',
                uri: message.metadata || '',
                bondingCurve: new web3_js_1.PublicKey(message.bondingCurveKey),
                creator: new web3_js_1.PublicKey('11111111111111111111111111111111'),
                createdTimestamp: tokenCreatedTime,
                signature: message.signature
            };
            this.jobQueue.push(tokenInfo);
            console.log(`Token added to job queue. Queue size: ${this.jobQueue.length}`);
            this.launchWorker();
        }
        catch (error) {
            console.error('Error handling token detection:', error);
        }
    }
    launchWorker() {
        if (this.activeWorkers >= this.maxConcurrentWorkers) {
            console.log(`🚧 Max workers (${this.maxConcurrentWorkers}) already active`);
            return;
        }
        if (this.jobQueue.length === 0) {
            console.log(`📭 Job queue is empty`);
            return;
        }
        this.activeWorkers++;
        console.log(`🚀 Launching worker ${this.activeWorkers}/${this.maxConcurrentWorkers}`);
        this.processJob().catch(error => {
            console.error('❌ Worker error:', error);
        }).finally(() => {
            this.activeWorkers--;
            console.log(`✅ Worker finished. Active: ${this.activeWorkers}/${this.maxConcurrentWorkers}`);
            if (this.jobQueue.length > 0) {
                this.launchWorker();
            }
        });
    }
    async processJob() {
        const tokenInfo = this.jobQueue.shift();
        if (!tokenInfo) {
            return;
        }
        const mintStr = tokenInfo.mint.toString();
        console.log(`\n⚡ Worker processing token: ${mintStr}`);
        console.log(`   📋 Remaining in queue: ${this.jobQueue.length}`);
        let creator = null;
        const maxRetries = 3;
        const retryDelay = 500;
        for (let attempt = 1; attempt <= maxRetries; attempt++) {
            try {
                const signature = tokenInfo.signature;
                if (!signature) {
                    throw new Error('No signature available for creator extraction');
                }
                creator = await (0, pubkeys_1.getCreatorFromLog)(this.connection, signature);
                if (creator) {
                    console.log(`✅ Creator extracted on attempt ${attempt}: ${creator.toString()}`);
                    break;
                }
            }
            catch (error) {
                console.log(`⚠️ Creator extraction attempt ${attempt}/${maxRetries} failed: ${error}`);
                if (attempt < maxRetries) {
                    console.log(`⏳ Retrying in ${retryDelay}ms...`);
                    await new Promise(resolve => setTimeout(resolve, retryDelay));
                }
            }
        }
        if (!creator) {
            console.warn(`⚠️ Could not extract creator for mint ${mintStr} after ${maxRetries} attempts.`);
            console.log(`🔄 Using fallback creator strategy for continuing purchase...`);
            creator = new web3_js_1.PublicKey('11111111111111111111111111111112');
        }
        const completeTokenInfo = {
            ...tokenInfo,
            creator: creator,
            signature: tokenInfo.signature
        };
        console.log(`🚀 TRIGGERING AUTO-BUY for ${mintStr}`);
        console.log(`   ⏰ Time since launch: ${tokenInfo.secondsSinceCreation}s`);
        console.log(`   🎯 Buy timing: ${tokenInfo.secondsSinceCreation}s post-launch`);
        this.stats.buyAttempts++;
        const result = await this.autoBuyer.executeBuy(completeTokenInfo);
        this.processBuyResult(result, completeTokenInfo);
    }
    passesFilters(message) {
        if (this.filters.maxAgeSeconds) {
            const currentTime = Date.now();
            if (message.createdTimestamp && !isNaN(message.createdTimestamp) && message.createdTimestamp > 0) {
                const tokenCreatedTime = message.createdTimestamp * 1000;
                const timeSinceCreation = currentTime - tokenCreatedTime;
                const secondsSinceCreation = Math.floor(timeSinceCreation / 1000);
                if (secondsSinceCreation > 0 && secondsSinceCreation > this.filters.maxAgeSeconds) {
                    console.log(`🚫 Token too old: ${secondsSinceCreation}s > ${this.filters.maxAgeSeconds}s since creation`);
                    return false;
                }
            }
        }
        if (this.filters.maxMarketCap) {
            const marketCap = parseFloat(message.marketCapSol);
            if (marketCap > this.filters.maxMarketCap) {
                console.log(`🚫 Market cap too high: ${marketCap} > ${this.filters.maxMarketCap}`);
                return false;
            }
        }
        if (this.filters.nameFilter && message.name) {
            if (!this.filters.nameFilter.test(message.name)) {
                console.log(`🚫 Name doesn't match filter: ${message.name}`);
                return false;
            }
        }
        if (this.filters.symbolFilter && message.symbol) {
            if (!this.filters.symbolFilter.test(message.symbol)) {
                console.log(`🚫 Symbol doesn't match filter: ${message.symbol}`);
                return false;
            }
        }
        return true;
    }
    processBuyResult(result, tokenInfo) {
        const timingInfo = tokenInfo.secondsSinceCreation ? `(${tokenInfo.secondsSinceCreation}s post-launch)` : '';
        if (result.success) {
            this.stats.successfulBuys++;
            this.stats.totalSpent += this.config.buyAmountSol;
            if (result.tokensReceived) {
                this.stats.totalTokens += result.tokensReceived.toNumber();
            }
            console.log(`✅ AUTO-BUY SUCCESSFUL!`);
            console.log(`   🎯 Token: ${tokenInfo.mint.toString()}`);
            console.log(`   🧾 Signature: ${result.signature}`);
            console.log(`   🪙 Tokens Received: ${result.tokensReceived?.toNumber() || 'Unknown'}`);
            console.log(`   ⏱️ Execution Time: ${result.executionTimeMs}ms`);
            console.log(`   💲 Final Price: ${result.finalPrice?.toFixed(8)} SOL`);
            console.log(`   🕐 Buy Timing: ${timingInfo}`);
        }
        else {
            console.log(`❌ AUTO-BUY FAILED!`);
            console.log(`   🎯 Token: ${tokenInfo.mint.toString()}`);
            console.log(`   ❌ Error: ${result.error}`);
            console.log(`   ⏱️ Execution Time: ${result.executionTimeMs}ms`);
            console.log(`   🕐 Buy Timing: ${timingInfo}`);
        }
        const totalExecutions = this.stats.buyAttempts;
        this.stats.averageExecutionTime =
            (this.stats.averageExecutionTime * (totalExecutions - 1) + result.executionTimeMs) / totalExecutions;
    }
    scheduleReconnect() {
        if (!this.isActive || this.isReconnecting)
            return;
        this.isReconnecting = true;
        this.reconnectAttempts++;
        if (this.reconnectAttempts > this.maxReconnectAttempts) {
            console.error('💥 Max reconnection attempts reached. Bot stopping...');
            this.stop();
            return;
        }
        console.log(`🔄 Scheduling reconnection attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts} in ${this.reconnectDelay}ms`);
        setTimeout(() => {
            if (this.isActive) {
                this.connectWebSocket();
            }
        }, this.reconnectDelay);
        this.reconnectDelay = Math.min(this.reconnectDelay * 2, 30000);
    }
    startStatsLogging() {
        const logInterval = setInterval(() => {
            if (!this.isActive) {
                clearInterval(logInterval);
                return;
            }
            this.stats.uptime = Date.now() - this.stats.startTime;
            this.logCurrentStats();
            console.log(`\n⚡ === PERFORMANCE METRICS ===`);
            console.log(`   🚀 Active Workers: ${this.activeWorkers}/${this.maxConcurrentWorkers}`);
            console.log(`   📋 Queue Length: ${this.jobQueue.length}`);
            console.log(`   🔄 Tokens in Cache: ${this.seenTokens.size}`);
            console.log(`   📡 WebSocket Status: ${this.logsSubscriptionId ? 'Connected' : 'Disconnected'}`);
            console.log(`   💾 Memory Usage: ${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2)} MB`);
            console.log(`==============================\n`);
        }, 60000);
    }
    logCurrentStats() {
        const uptimeMinutes = Math.floor(this.stats.uptime / 60000);
        const successRate = this.stats.buyAttempts > 0 ?
            ((this.stats.successfulBuys / this.stats.buyAttempts) * 100).toFixed(1) : '0.0';
        console.log(`\n📊 === BOT STATISTICS ===`);
        console.log(`   ⏰ Uptime: ${uptimeMinutes} minutes`);
        console.log(`   🎯 Tokens Detected: ${this.stats.tokensDetected}`);
        console.log(`   🔄 Buy Attempts: ${this.stats.buyAttempts}`);
        console.log(`   ✅ Successful Buys: ${this.stats.successfulBuys}`);
        console.log(`   📈 Success Rate: ${successRate}%`);
        console.log(`   💰 Total Spent: ${this.stats.totalSpent.toFixed(4)} SOL`);
        console.log(`   ⚡ Avg Execution: ${this.stats.averageExecutionTime.toFixed(0)}ms`);
        console.log(`========================\n`);
    }
    logFinalStats() {
        console.log(`\n🏁 === FINAL STATISTICS ===`);
        this.logCurrentStats();
    }
    updateFilters(newFilters) {
        this.filters = { ...this.filters, ...newFilters };
        console.log(`🔧 Bot filters updated:`, this.filters);
    }
    cleanupSeenTokens() {
        const beforeCount = this.seenTokens.size;
        if (this.seenTokens.size > 1000) {
            this.seenTokens.clear();
            console.log(`🧹 Cleaned up seen tokens. Before: ${beforeCount}, After: ${this.seenTokens.size}`);
        }
        this.cleanCache();
        console.log(`🧹 HTTP cache cleaned. Current size: ${this.httpCache.size}`);
    }
    async buildAndSendBuyTx(creator, creatorVault, originSignature) {
        console.time('transactionBuild');
        const startTime = Date.now();
        try {
            console.log(`🏗️ Building buy transaction...`);
            console.log(`   👤 Creator: ${creator.toBase58()}`);
            console.log(`   🏦 Creator Vault: ${creatorVault.toBase58()}`);
            console.log(`   📜 Origin Signature: ${originSignature}`);
            const originTx = await this.getTransactionWithRetry(originSignature, 3);
            if (!originTx) {
                throw new Error('Could not fetch origin transaction for mint extraction');
            }
            const mintAddress = originTx.transaction.message.staticAccountKeys[1];
            console.log(`🪙 Token mint: ${mintAddress.toBase58()}`);
            const tokenInfo = {
                mint: mintAddress,
                bondingCurve: creatorVault,
                associatedBondingCurve: creatorVault,
                creator: creator,
                name: 'Dynamic Token',
                symbol: 'DYN',
                createdTimestamp: Date.now(),
                signature: originSignature
            };
            console.log(`💰 Initiating purchase with dynamic creator vault...`);
            const result = await this.autoBuyer.executeBuy(tokenInfo);
            if (result.success) {
                console.log(`✅ Purchase successful!`);
                console.log(`   📜 Signature: ${result.signature}`);
                console.log(`   🪙 Tokens received: ${result.tokensReceived?.toString()}`);
                this.stats.successfulBuys++;
            }
            else {
                console.log(`❌ Purchase failed: ${result.error}`);
            }
            this.stats.buyAttempts++;
            const buildTime = Date.now() - startTime;
            console.log(`🏗️ Transaction build completed in: ${buildTime}ms`);
        }
        catch (error) {
            console.error('❌ Error in buildAndSendBuyTx:', error);
            console.log(`🕐 Transaction build failed after: ${Date.now() - startTime}ms`);
        }
        finally {
            console.timeEnd('transactionBuild');
        }
    }
    async getTransactionWithRetry(signature, maxRetries = 3) {
        for (let attempt = 1; attempt <= maxRetries; attempt++) {
            try {
                console.log(`🔄 Fetching transaction (attempt ${attempt}/${maxRetries}): ${signature}`);
                const tx = await this.connection.getTransaction(signature, {
                    maxSupportedTransactionVersion: 0,
                    commitment: 'confirmed'
                });
                if (tx) {
                    console.log(`✅ Transaction fetched successfully on attempt ${attempt}`);
                    return tx;
                }
                else {
                    console.log(`⚠️ Transaction not found on attempt ${attempt}`);
                }
            }
            catch (error) {
                console.error(`❌ RPC error on attempt ${attempt}:`, error);
                if (attempt === maxRetries) {
                    throw error;
                }
                const delay = Math.pow(2, attempt - 1) * 100;
                console.log(`⏳ Retrying in ${delay}ms...`);
                await new Promise(resolve => setTimeout(resolve, delay));
            }
        }
        throw new Error(`Failed to fetch transaction after ${maxRetries} attempts`);
    }
    async startPumpLogsSubscription() {
        try {
            console.log('📡 Starting pump.fun program logs subscription...');
            this.logsSubscriptionId = this.connection.onLogs(PUMP_FUN_PROGRAM, async (logs) => {
                if (logs.logs.some(log => log.includes('Instruction: Create'))) {
                    console.log(`🎯 Create instruction detected: ${logs.signature}`);
                    try {
                        const tokenInfo = await this.extractFromLogs(logs.logs, logs.signature);
                        if (tokenInfo) {
                            console.log(`✅ Token extracted from logs: ${tokenInfo.mint.toString()}`);
                            console.log(`   📛 Name: ${tokenInfo.name}`);
                            console.log(`   🔤 Symbol: ${tokenInfo.symbol}`);
                            console.log(`   👤 Creator: ${tokenInfo.creator?.toString()}`);
                            this.jobQueue.push(tokenInfo);
                            if (this.activeWorkers < this.maxConcurrentWorkers) {
                                this.processJob().catch(error => {
                                    console.error(`❌ Error in processJob: ${error}`);
                                });
                            }
                        }
                        else {
                            console.log(`⚠️ Failed to extract token info from logs (skipping invalid token)`);
                        }
                    }
                    catch (error) {
                        console.error(`❌ Error in extractFromLogs: ${error}`);
                    }
                }
            }, 'processed');
            console.log(`✅ Pump.fun logs subscription started (ID: ${this.logsSubscriptionId})`);
        }
        catch (error) {
            console.error('❌ Error starting pump.fun logs subscription:', error);
        }
    }
    getStats() {
        return {
            ...this.stats,
            uptime: Date.now() - this.stats.startTime
        };
    }
    isRunning() {
        return this.isActive;
    }
}
exports.PumpFunBot = PumpFunBot;
//# sourceMappingURL=pump-bot.js.map