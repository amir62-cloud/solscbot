import fs from 'fs';
import path from 'path';

/**
 * 📊 Trade Logger - جزئیات کامل معاملات
 * 
 * این کلاس تمام جزئیات خرید، فروش و کارمزدها را ثبت می‌کند
 */
export class TradeLogger {
    private logFile: string;
    private startTime: number;

    constructor() {
        this.startTime = Date.now();
        this.logFile = path.join(process.cwd(), `trade-log-${this.getTimestamp()}.json`);
        this.initializeLog();
    }

    private getTimestamp(): string {
        return new Date().toISOString().replace(/[:.]/g, '-');
    }

    private initializeLog(): void {
        const initialData = {
            session_start: new Date().toISOString(),
            wallet_address: null,
            initial_balance: null,
            trades: [],
            total_spent: 0,
            total_fees: 0,
            tokens_purchased: [],
            session_summary: {
                total_trades: 0,
                successful_trades: 0,
                failed_trades: 0,
                total_execution_time: 0
            }
        };

        fs.writeFileSync(this.logFile, JSON.stringify(initialData, null, 2));
        console.log(`📝 Trade log initialized: ${this.logFile}`);
    }

    /**
     * ثبت اطلاعات اولیه والت
     */
    logWalletInfo(address: string, balance: number): void {
        const data = this.readLog();
        data.wallet_address = address;
        data.initial_balance = balance;
        this.writeLog(data);
        
        console.log(`💳 Wallet logged: ${address} (${balance.toFixed(6)} SOL)`);
    }

    /**
     * ثبت تشخیص توکن جدید
     */
    logTokenDetection(tokenInfo: any): void {
        const data = this.readLog();
        
        const detection = {
            timestamp: new Date().toISOString(),
            token_address: tokenInfo.mint?.toString() || tokenInfo.tokenAddress,
            token_name: tokenInfo.name || 'Unknown',
            token_symbol: tokenInfo.symbol || 'Unknown',
            market_cap_sol: tokenInfo.marketCapSol || 'Unknown',
            detection_source: 'pumpportal.fun',
            bonding_curve: tokenInfo.bondingCurve?.toString() || 'Unknown',
            created_timestamp: tokenInfo.createdTimestamp || null,
            seconds_since_creation: tokenInfo.secondsSinceCreation || null,
            age_status: tokenInfo.secondsSinceCreation <= 30 ? 'fresh' : 'old'
        };

        if (!data.tokens_detected) {
            data.tokens_detected = [];
        }
        data.tokens_detected.push(detection);
        this.writeLog(data);

        console.log(`🎯 TOKEN DETECTED LOGGED: ${detection.token_address}`);
        console.log(`   📛 Name: ${detection.token_name}`);
        console.log(`   🏷️ Symbol: ${detection.token_symbol}`);
        if (detection.seconds_since_creation !== null) {
            console.log(`   ⏰ Age: ${detection.seconds_since_creation}s (${detection.age_status})`);
        }
        console.log(`   💰 Market Cap: ${detection.market_cap_sol} SOL`);
    }

    /**
     * ثبت شروع فرآیند خرید
     */
    logBuyStart(tokenAddress: string, amountSol: number): string {
        const tradeId = `trade_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const data = this.readLog();

        const trade = {
            trade_id: tradeId,
            type: 'BUY',
            token_address: tokenAddress,
            status: 'STARTED',
            amount_sol: amountSol,
            start_time: new Date().toISOString(),
            start_timestamp: Date.now(),
            steps: [],
            fees: {
                transaction_fee: null,
                priority_fee: null,
                total_fee: null
            },
            result: {
                success: false,
                tokens_received: null,
                final_price: null,
                slippage_actual: null,
                signature: null
            }
        };

        data.trades.push(trade);
        this.writeLog(data);

        console.log(`🚀 BUY STARTED LOGGED: ${tradeId}`);
        console.log(`   🎯 Token: ${tokenAddress}`);
        console.log(`   💰 Amount: ${amountSol} SOL`);

        return tradeId;
    }

    /**
     * ثبت مرحله‌ای از فرآیند خرید
     */
    logBuyStep(tradeId: string, step: string, details: any, duration?: number): void {
        const data = this.readLog();
        const trade = data.trades.find((t: any) => t.trade_id === tradeId);
        
        if (trade) {
            const stepLog = {
                step: step,
                timestamp: new Date().toISOString(),
                duration_ms: duration,
                details: details
            };
            
            trade.steps.push(stepLog);
            this.writeLog(data);

            console.log(`📋 STEP LOGGED [${tradeId}]: ${step}`);
            if (duration) {
                console.log(`   ⏱️ Duration: ${duration}ms`);
            }
            if (details) {
                console.log(`   📝 Details:`, JSON.stringify(details, null, 2));
            }
        }
    }

    /**
     * ثبت کارمزدها
     */
    logFees(tradeId: string, transactionFee: number, priorityFee?: number): void {
        const data = this.readLog();
        const trade = data.trades.find((t: any) => t.trade_id === tradeId);
        
        if (trade) {
            trade.fees.transaction_fee = transactionFee;
            trade.fees.priority_fee = priorityFee || 0;
            trade.fees.total_fee = transactionFee + (priorityFee || 0);
            
            data.total_fees += trade.fees.total_fee;
            this.writeLog(data);

            console.log(`💸 FEES LOGGED [${tradeId}]:`);
            console.log(`   🧾 Transaction Fee: ${transactionFee.toFixed(8)} SOL`);
            if (priorityFee) {
                console.log(`   🚀 Priority Fee: ${priorityFee.toFixed(8)} SOL`);
            }
            console.log(`   💰 Total Fee: ${trade.fees.total_fee.toFixed(8)} SOL`);
        }
    }

    /**
     * ثبت نتیجه نهایی خرید
     */
    logBuyResult(
        tradeId: string, 
        success: boolean, 
        signature?: string, 
        tokensReceived?: number,
        finalPrice?: number,
        slippage?: number,
        error?: string
    ): void {
        const data = this.readLog();
        const trade = data.trades.find((t: any) => t.trade_id === tradeId);
        
        if (trade) {
            trade.status = success ? 'COMPLETED' : 'FAILED';
            trade.end_time = new Date().toISOString();
            trade.end_timestamp = Date.now();
            trade.execution_time_ms = trade.end_timestamp - trade.start_timestamp;
            
            trade.result.success = success;
            trade.result.signature = signature;
            trade.result.tokens_received = tokensReceived;
            trade.result.final_price = finalPrice;
            trade.result.slippage_actual = slippage;
            trade.result.error = error;

            // Update session summary
            data.session_summary.total_trades++;
            if (success) {
                data.session_summary.successful_trades++;
                data.total_spent += trade.amount_sol;
                
                // Add to purchased tokens
                data.tokens_purchased.push({
                    token_address: trade.token_address,
                    amount_sol: trade.amount_sol,
                    tokens_received: tokensReceived,
                    purchase_time: trade.end_time,
                    signature: signature
                });
            } else {
                data.session_summary.failed_trades++;
            }
            
            data.session_summary.total_execution_time += trade.execution_time_ms;
            this.writeLog(data);

            console.log(`🏁 BUY RESULT LOGGED [${tradeId}]:`);
            console.log(`   ✅ Success: ${success}`);
            if (signature) {
                console.log(`   🧾 Signature: ${signature}`);
            }
            if (tokensReceived) {
                console.log(`   🪙 Tokens: ${tokensReceived.toFixed(6)}`);
            }
            if (finalPrice) {
                console.log(`   💲 Price: ${finalPrice.toFixed(8)} SOL`);
            }
            if (error) {
                console.log(`   ❌ Error: ${error}`);
            }
            console.log(`   ⏱️ Execution: ${trade.execution_time_ms}ms`);
        }
    }

    /**
     * ثبت آمار نهایی session
     */
    logSessionSummary(): void {
        const data = this.readLog();
        const endTime = Date.now();
        const sessionDuration = endTime - this.startTime;

        data.session_end = new Date().toISOString();
        data.session_duration_ms = sessionDuration;
        
        // Calculate success rate
        const successRate = data.session_summary.total_trades > 0 
            ? (data.session_summary.successful_trades / data.session_summary.total_trades) * 100 
            : 0;

        data.session_summary.success_rate_percent = parseFloat(successRate.toFixed(2));
        data.session_summary.average_execution_time_ms = data.session_summary.total_trades > 0 
            ? data.session_summary.total_execution_time / data.session_summary.total_trades 
            : 0;

        this.writeLog(data);

        console.log(`\n📊 === SESSION SUMMARY LOGGED ===`);
        console.log(`⏰ Duration: ${Math.floor(sessionDuration / 60000)} minutes`);
        console.log(`🔄 Total Trades: ${data.session_summary.total_trades}`);
        console.log(`✅ Successful: ${data.session_summary.successful_trades}`);
        console.log(`❌ Failed: ${data.session_summary.failed_trades}`);
        console.log(`📈 Success Rate: ${data.session_summary.success_rate_percent}%`);
        console.log(`💰 Total Spent: ${data.total_spent.toFixed(6)} SOL`);
        console.log(`💸 Total Fees: ${data.total_fees.toFixed(6)} SOL`);
        console.log(`⚡ Avg Execution: ${data.session_summary.average_execution_time_ms.toFixed(0)}ms`);
        console.log(`📝 Log File: ${this.logFile}`);
        console.log(`================================\n`);
    }

    /**
     * دریافت آدرس آخرین توکن خریداری شده
     */
    getLastPurchasedToken(): string | null {
        const data = this.readLog();
        if (data.tokens_purchased && data.tokens_purchased.length > 0) {
            const lastToken = data.tokens_purchased[data.tokens_purchased.length - 1];
            return lastToken.token_address;
        }
        return null;
    }

    /**
     * دریافت مسیر فایل لاگ
     */
    getLogFilePath(): string {
        return this.logFile;
    }

    private readLog(): any {
        try {
            const content = fs.readFileSync(this.logFile, 'utf8');
            return JSON.parse(content);
        } catch (error) {
            console.error('Error reading log file:', error);
            return {};
        }
    }

    private writeLog(data: any): void {
        try {
            fs.writeFileSync(this.logFile, JSON.stringify(data, null, 2));
        } catch (error) {
            console.error('Error writing log file:', error);
        }
    }
}
