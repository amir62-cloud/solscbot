"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrderScheduler = void 0;
const events_1 = require("events");
const logger_1 = require("./logger");
/**
 * سیستم زمان‌بندی سفارشات
 * Order Scheduling System with Auto-Sell Timer
 */
const logger = new logger_1.Logger();
class OrderScheduler extends events_1.EventEmitter {
    constructor(botManager, config = {
        defaultSellTimeoutSeconds: 300,
        checkIntervalMs: 1000,
        maxActiveOrders: 10,
        defaultTargetProfit: 20,
        defaultMaxLoss: 10
    }) {
        super();
        this.botManager = botManager;
        this.config = config;
        this.activeOrders = new Map();
        this.timers = new Map();
        this.checkInterval = null;
        this.isRunning = false;
        this.startMonitoring();
    }
    /**
     * شروع نظارت بر سفارشات
     */
    startMonitoring() {
        if (this.isRunning)
            return;
        this.isRunning = true;
        this.checkInterval = setInterval(() => {
            this.checkOrders();
        }, this.config.checkIntervalMs);
        logger.info('🕒 Order Scheduler started');
        console.log('🕒 سیستم زمان‌بندی سفارشات شروع شد');
    }
    /**
     * ایجاد سفارش زمان‌بندی شده
     */
    async scheduleOrder(params) {
        // بررسی حداکثر سفارشات فعال
        if (this.activeOrders.size >= this.config.maxActiveOrders) {
            throw new Error(`حداکثر ${this.config.maxActiveOrders} سفارش فعال مجاز است`);
        }
        const orderId = `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const sellTimeoutSeconds = params.sellTimeoutSeconds || this.config.defaultSellTimeoutSeconds;
        const buyTime = new Date();
        const scheduledSellTime = new Date(buyTime.getTime() + (sellTimeoutSeconds * 1000));
        const order = {
            id: orderId,
            positionId: params.positionId,
            tokenAddress: params.tokenAddress,
            buyPrice: params.buyPrice,
            targetProfit: params.targetProfit || this.config.defaultTargetProfit,
            maxLossPercent: params.maxLossPercent || this.config.defaultMaxLoss,
            sellTimeoutSeconds,
            buyTime,
            scheduledSellTime,
            status: 'active'
        };
        // ذخیره سفارش
        this.activeOrders.set(orderId, order);
        // تنظیم تایمر فروش اجباری
        this.setOrderTimer(order);
        logger.info(`📅 Scheduled order created: ${orderId}`, {
            tokenAddress: params.tokenAddress,
            sellTimeoutSeconds,
            scheduledSellTime: scheduledSellTime.toISOString()
        });
        console.log(`📅 سفارش زمان‌بندی شد: ${params.tokenAddress}`);
        console.log(`⏰ زمان فروش: ${scheduledSellTime.toLocaleString()}`);
        console.log(`🎯 سود هدف: ${order.targetProfit}%`);
        console.log(`🛑 حد ضرر: ${order.maxLossPercent}%`);
        this.emit('orderScheduled', order);
        return order;
    }
    /**
     * تنظیم تایمر برای سفارش
     */
    setOrderTimer(order) {
        const timeUntilSell = order.scheduledSellTime.getTime() - Date.now();
        if (timeUntilSell <= 0) {
            // زمان گذشته، فوری فروش
            this.executeTimedSell(order);
            return;
        }
        const timer = setTimeout(() => {
            this.executeTimedSell(order);
        }, timeUntilSell);
        this.timers.set(order.id, timer);
    }
    /**
     * اجرای فروش زمان‌بندی شده
     */
    async executeTimedSell(order) {
        if (order.status !== 'active')
            return;
        try {
            console.log(`⏰ زمان فروش رسید: ${order.tokenAddress}`);
            logger.info(`⏰ Executing timed sell for order: ${order.id}`);
            // اجرای فروش
            const sellResult = await this.botManager.sell({
                tokenAddress: order.tokenAddress,
                percentage: 100, // فروش کامل
                reason: 'timeout'
            });
            if (sellResult.success) {
                order.status = 'sold';
                order.sellPrice = sellResult.price || 0;
                order.sellReason = 'timeout';
                order.actualProfit = this.calculateProfit(order);
                console.log(`✅ فروش زمان‌بندی موفق: ${order.tokenAddress}`);
                console.log(`💰 قیمت فروش: ${order.sellPrice}`);
                console.log(`📊 سود/ضرر: ${order.actualProfit?.toFixed(2)}%`);
                this.emit('orderSold', order);
            }
            else {
                console.log(`❌ خطا در فروش زمان‌بندی: ${order.tokenAddress}`);
                logger.error(`Failed to execute timed sell for order: ${order.id}`, sellResult.error);
            }
        }
        catch (error) {
            logger.error(`Error executing timed sell for order: ${order.id}`, error);
            console.log(`❌ خطا در فروش: ${error.message}`);
        }
        finally {
            // پاکسازی
            this.cleanupOrder(order.id);
        }
    }
    /**
     * بررسی دوره‌ای سفارشات برای سود/ضرر
     */
    async checkOrders() {
        if (this.activeOrders.size === 0)
            return;
        for (const [orderId, order] of this.activeOrders) {
            if (order.status !== 'active')
                continue;
            try {
                // دریافت قیمت فعلی توکن
                const currentPrice = await this.getCurrentTokenPrice(order.tokenAddress);
                if (!currentPrice)
                    continue;
                const profitPercent = ((currentPrice - order.buyPrice) / order.buyPrice) * 100;
                // بررسی سود هدف
                if (profitPercent >= order.targetProfit) {
                    await this.executeProfitSell(order, currentPrice, profitPercent);
                }
                // بررسی حد ضرر
                else if (Math.abs(profitPercent) >= order.maxLossPercent && profitPercent < 0) {
                    await this.executeStopLoss(order, currentPrice, profitPercent);
                }
            }
            catch (error) {
                logger.error(`Error checking order: ${orderId}`, error);
            }
        }
    }
    /**
     * اجرای فروش سود
     */
    async executeProfitSell(order, currentPrice, profitPercent) {
        console.log(`🎯 سود هدف رسید: ${order.tokenAddress} (+${profitPercent.toFixed(2)}%)`);
        const sellResult = await this.botManager.sell({
            tokenAddress: order.tokenAddress,
            percentage: 100,
            reason: 'profit'
        });
        if (sellResult.success) {
            order.status = 'sold';
            order.sellPrice = currentPrice;
            order.sellReason = 'profit';
            order.actualProfit = profitPercent;
            console.log(`✅ فروش سود موفق: ${order.tokenAddress}`);
            this.emit('orderSold', order);
        }
        this.cleanupOrder(order.id);
    }
    /**
     * اجرای حد ضرر
     */
    async executeStopLoss(order, currentPrice, lossPercent) {
        console.log(`🛑 حد ضرر رسید: ${order.tokenAddress} (${lossPercent.toFixed(2)}%)`);
        const sellResult = await this.botManager.sell({
            tokenAddress: order.tokenAddress,
            percentage: 100,
            reason: 'stop_loss'
        });
        if (sellResult.success) {
            order.status = 'sold';
            order.sellPrice = currentPrice;
            order.sellReason = 'loss';
            order.actualProfit = lossPercent;
            console.log(`✅ فروش ضرر موفق: ${order.tokenAddress}`);
            this.emit('orderSold', order);
        }
        this.cleanupOrder(order.id);
    }
    /**
     * دریافت قیمت فعلی توکن
     */
    async getCurrentTokenPrice(tokenAddress) {
        try {
            // اینجا باید API مناسب برای دریافت قیمت استفاده شود
            // فعلاً یک mock price برمی‌گردانیم
            return Math.random() * 100; // Mock price
        }
        catch (error) {
            logger.error(`Error fetching price for token: ${tokenAddress}`, error);
            return null;
        }
    }
    /**
     * محاسبه سود
     */
    calculateProfit(order) {
        if (!order.sellPrice)
            return 0;
        return ((order.sellPrice - order.buyPrice) / order.buyPrice) * 100;
    }
    /**
     * لغو سفارش
     */
    cancelOrder(orderId) {
        const order = this.activeOrders.get(orderId);
        if (!order || order.status !== 'active')
            return false;
        order.status = 'cancelled';
        this.cleanupOrder(orderId);
        console.log(`🚫 سفارش لغو شد: ${orderId}`);
        this.emit('orderCancelled', order);
        return true;
    }
    /**
     * لغو تمام سفارشات مربوط به یک توکن خاص
     * 🚨 مهم: زمانی که توکن فروخته شد باید تمام سفارشات آن لغو شوند
     */
    cancelOrdersByToken(tokenAddress) {
        let cancelledCount = 0;
        for (const [orderId, order] of this.activeOrders.entries()) {
            if (order.tokenAddress === tokenAddress && order.status === 'active') {
                order.status = 'cancelled';
                this.cleanupOrder(orderId);
                cancelledCount++;
                console.log(`🚫 سفارش ${orderId} برای توکن ${tokenAddress} لغو شد`);
                this.emit('orderCancelled', order);
            }
        }
        if (cancelledCount > 0) {
            console.log(`✅ ${cancelledCount} سفارش برای توکن ${tokenAddress} لغو شد`);
        }
        return cancelledCount;
    }
    /**
     * پاکسازی سفارش
     */
    cleanupOrder(orderId) {
        const timer = this.timers.get(orderId);
        if (timer) {
            clearTimeout(timer);
            this.timers.delete(orderId);
        }
        this.activeOrders.delete(orderId);
    }
    /**
     * دریافت سفارشات فعال
     */
    getActiveOrders() {
        return Array.from(this.activeOrders.values()).filter(order => order.status === 'active');
    }
    /**
     * دریافت تاریخچه سفارشات
     */
    getOrderHistory() {
        return Array.from(this.activeOrders.values()).filter(order => order.status !== 'active');
    }
    /**
     * آمار سفارشات
     */
    getStats() {
        const orders = Array.from(this.activeOrders.values());
        const soldOrders = orders.filter(o => o.status === 'sold');
        const profits = soldOrders.filter(o => (o.actualProfit || 0) > 0);
        const losses = soldOrders.filter(o => (o.actualProfit || 0) < 0);
        return {
            activeOrders: orders.filter(o => o.status === 'active').length,
            totalProfit: profits.reduce((sum, o) => sum + (o.actualProfit || 0), 0),
            totalLoss: Math.abs(losses.reduce((sum, o) => sum + (o.actualProfit || 0), 0)),
            successfulOrders: profits.length,
            failedOrders: losses.length
        };
    }
    /**
     * توقف سیستم
     */
    stop() {
        this.isRunning = false;
        if (this.checkInterval) {
            clearInterval(this.checkInterval);
            this.checkInterval = null;
        }
        // پاکسازی همه تایمرها
        for (const [orderId, timer] of this.timers) {
            clearTimeout(timer);
        }
        this.timers.clear();
        console.log('🛑 سیستم زمان‌بندی سفارشات متوقف شد');
        logger.info('🛑 Order Scheduler stopped');
    }
}
exports.OrderScheduler = OrderScheduler;
//# sourceMappingURL=order-scheduler.js.map