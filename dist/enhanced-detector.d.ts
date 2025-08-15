/**
 * 🎯 Enhanced Token Detection with Log Monitoring
 * این فایل منطق جدید برای پیدا کردن توکن‌های جدید را پیاده می‌کند
 * بر اساس monitoring logs شبکه و اضافه کردن به لیست خرید
 */
import { PublicKey } from '@solana/web3.js';
import { EventEmitter } from 'events';
export interface NewTokenDetectionResult {
    tokenMint: PublicKey;
    bondingCurve: PublicKey;
    creator: PublicKey;
    signature: string;
    slot: number;
    blockTime: number;
    shouldBuy: boolean;
}
export declare class EnhancedTokenDetector extends EventEmitter {
    private connection;
    private isRunning;
    private buyList;
    private processedSignatures;
    constructor();
    /**
     * 🚀 Start enhanced token detection using logs monitoring
     */
    startLogMonitoring(): Promise<void>;
    /**
     * 📊 Monitor network logs for new token creation
     */
    private monitorNetworkLogs;
    /**
     * 🔍 Process individual signature to detect new token creation
     */
    private processSignature;
    /**
     * 🧮 Analyze transaction for token creation
     */
    private analyzeTransactionForTokenCreation;
    /**
     * 📝 Evaluate criteria for buying new token
     */
    private evaluateBuyCriteria;
    /**
     * 💰 Add token to buy list
     */
    private addToBuyList;
    /**
     * 📋 Get current buy list
     */
    getBuyList(): string[];
    /**
     * 🛑 Stop log monitoring
     */
    stopLogMonitoring(): Promise<void>;
    /**
     * 💤 Sleep utility
     */
    private sleep;
}
