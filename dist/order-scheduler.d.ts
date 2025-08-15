import { EventEmitter } from 'events';
import { BotManager } from './bot-manager';
/**
 * سیستم زمان‌بندی سفارشات
 * Order Scheduling System with Auto-Sell Timer
 */
export interface ScheduledOrder {
    id: string;
    positionId: string;
    tokenAddress: string;
    buyPrice: number;
    targetProfit: number;
    maxLossPercent: number;
    sellTimeoutSeconds: number;
    buyTime: Date;
    scheduledSellTime: Date;
    status: 'active' | 'sold' | 'expired' | 'cancelled';
    sellPrice?: number;
    actualProfit?: number;
    sellReason?: 'profit' | 'loss' | 'timeout' | 'manual';
}
export interface OrderSchedulerConfig {
    defaultSellTimeoutSeconds: number;
    checkIntervalMs: number;
    maxActiveOrders: number;
    defaultTargetProfit: number;
    defaultMaxLoss: number;
}
export declare class OrderScheduler extends EventEmitter {
    private botManager;
    private config;
    private activeOrders;
    private timers;
    private checkInterval;
    private isRunning;
    constructor(botManager: BotManager, config?: OrderSchedulerConfig);
    /**
     * شروع نظارت بر سفارشات
     */
    private startMonitoring;
    /**
     * ایجاد سفارش زمان‌بندی شده
     */
    scheduleOrder(params: {
        positionId: string;
        tokenAddress: string;
        buyPrice: number;
        sellTimeoutSeconds?: number;
        targetProfit?: number;
        maxLossPercent?: number;
    }): Promise<ScheduledOrder>;
    /**
     * تنظیم تایمر برای سفارش
     */
    private setOrderTimer;
    /**
     * اجرای فروش زمان‌بندی شده
     */
    private executeTimedSell;
    /**
     * بررسی دوره‌ای سفارشات برای سود/ضرر
     */
    private checkOrders;
    /**
     * اجرای فروش سود
     */
    private executeProfitSell;
    /**
     * اجرای حد ضرر
     */
    private executeStopLoss;
    /**
     * دریافت قیمت فعلی توکن
     */
    private getCurrentTokenPrice;
    /**
     * محاسبه سود
     */
    private calculateProfit;
    /**
     * لغو سفارش
     */
    cancelOrder(orderId: string): boolean;
    /**
     * لغو تمام سفارشات مربوط به یک توکن خاص
     * 🚨 مهم: زمانی که توکن فروخته شد باید تمام سفارشات آن لغو شوند
     */
    cancelOrdersByToken(tokenAddress: string): number;
    /**
     * پاکسازی سفارش
     */
    private cleanupOrder;
    /**
     * دریافت سفارشات فعال
     */
    getActiveOrders(): ScheduledOrder[];
    /**
     * دریافت تاریخچه سفارشات
     */
    getOrderHistory(): ScheduledOrder[];
    /**
     * آمار سفارشات
     */
    getStats(): {
        activeOrders: number;
        totalProfit: number;
        totalLoss: number;
        successfulOrders: number;
        failedOrders: number;
    };
    /**
     * توقف سیستم
     */
    stop(): void;
}
