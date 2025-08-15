#!/usr/bin/env node

// CLI entry point for PumpFun Sniper Bot
import { main } from '../src/index';
import { logger } from '../src/shared/logger';

/**
 * 🎯 CLI entry point for PumpFun Sniper Bot
 */
async function startCLI() {
    try {
        logger.info('🚀 Starting PumpFun Sniper Bot CLI...');
        
        // Start the main bot
        await main();
        
    } catch (error) {
        logger.error('❌ CLI startup failed:', error);
        process.exit(1);
    }
}

// Start CLI
if (require.main === module) {
    startCLI().catch((error) => {
        console.error('💥 Critical CLI error:', error);
        process.exit(1);
    });
}
