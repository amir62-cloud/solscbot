"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const enhanced_detector_1 = require("./enhanced-detector");
async function main() {
    try {
        console.log("Starting enhanced detector test...");
        // Create enhanced detector instance
        const enhancedDetector = new enhanced_detector_1.EnhancedTokenDetector();
        // Listen for new token detection events
        enhancedDetector.on('newTokenDetected', (result) => {
            console.log('🚨 New token detected!');
            console.log(`Token: ${result.tokenMint}`);
            console.log(`Signature: ${result.signature}`);
            console.log(`Timestamp: ${new Date().toISOString()}`);
        });
        enhancedDetector.on('tokenAddedToBuyList', (data) => {
            console.log('🎯 Token added to buy list:');
            console.log(`Token: ${data.tokenMint}`);
            console.log(`Priority: ${data.priority}`);
        });
        enhancedDetector.on('error', (error) => {
            console.error('Enhanced detector error:', error);
        });
        // Initialize enhanced detector
        console.log("Initializing enhanced detector...");
        await enhancedDetector.startLogMonitoring();
        console.log("Enhanced detector initialized successfully");
        // Keep the process running
        process.on('SIGINT', async () => {
            console.log('\nReceived SIGINT. Cleaning up...');
            await enhancedDetector.stopLogMonitoring();
            process.exit(0);
        });
    }
    catch (error) {
        console.error("Error:", error);
        process.exit(1);
    }
}
main();
//# sourceMappingURL=simpleTest.js.map