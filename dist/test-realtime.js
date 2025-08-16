"use strict";
/**
 * 🧪 Real-time Token Detection Test
 * تست live monitoring توکن‌های جدید با solana logs
 */
Object.defineProperty(exports, "__esModule", { value: true });
const rpc_manager_1 = require("./rpc-manager");
const enhanced_detector_1 = require("./enhanced-detector");
async function testRealTimeDetection() {
    console.log('🚀 Starting real-time PumpFun token detection test...\n');
    try {
        const rpc = rpc_manager_1.RPCManager.getInstance();
        const detector = new enhanced_detector_1.EnhancedTokenDetector(rpc);
        // Listen for token detections
        detector.on('tokenDetected', (token) => {
            console.log('\n🎉 NEW TOKEN DETECTED!');
            console.log(`📍 Address: ${token.tokenAddress}`);
            console.log(`📝 Signature: ${token.transactionSignature}`);
            console.log(`🔧 Type: ${token.logType}`);
            console.log(`⏰ Block Time: ${new Date(token.blockTime).toISOString()}`);
            console.log('-------------------------------------------\n');
        });
        // Start monitoring
        await detector.startLogMonitoring();
        console.log('👀 Real-time monitoring active...');
        console.log('⏳ Waiting for new token launches...');
        console.log('💡 Press Ctrl+C to stop\n');
        // Keep running until interrupted
        const cleanup = async () => {
            console.log('\n🛑 Stopping detection...');
            await detector.stopLogMonitoring();
            process.exit(0);
        };
        process.on('SIGINT', cleanup);
        process.on('SIGTERM', cleanup);
        // Keep the process alive and show status
        setInterval(() => {
            if (detector.isMonitoring()) {
                console.log(`💓 Still monitoring... Detected: ${detector.getDetectedCount()} tokens | ${new Date().toISOString()}`);
            }
        }, 30000); // Status update every 30 seconds
    }
    catch (error) {
        console.error('❌ Error in real-time detection test:', error);
        process.exit(1);
    }
}
if (require.main === module) {
    testRealTimeDetection().catch(console.error);
}
//# sourceMappingURL=test-realtime.js.map