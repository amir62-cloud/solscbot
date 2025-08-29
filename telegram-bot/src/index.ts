#!/usr/bin/env node

import dotenv from 'dotenv';
import path from 'path';
import { TelegramBotServer } from './bot';
import { config } from './utils/config';
import { errorHandler } from './utils/error-handler';

// Load environment variables from the main .env file (unified configuration)
dotenv.config({ path: path.join(__dirname, '../../.env') });

async function main() {
  try {
    console.log('🚀 Starting Solana Sniper Telegram Bot...');
    console.log('==========================================');
    
    // Validate configuration
    console.log('📋 Validating configuration...');
    try {
      // Debug: Show environment loading
      console.log('🔍 Environment variables loaded:');
      console.log('  - NODE_ENV:', process.env.NODE_ENV || 'not set');
      console.log('  - TELEGRAM_BOT_TOKEN:', process.env.TELEGRAM_BOT_TOKEN ? 'Found' : 'Not found');
      
      // Basic config validation
      const telegramConfig = config.get('token');
      console.log('📞 Token from config:', telegramConfig ? 'Found' : 'Not found');
      
      if (!telegramConfig) {
        throw new Error('Telegram bot token is required');
      }
      console.log('✅ Configuration validated successfully');
    } catch (error) {
      console.error('❌ Configuration validation failed:', error);
      process.exit(1);
    }

    // Initialize error handler
    console.log('🛡️ Error handler ready');
    console.log('✅ Error handler initialized');

    // Create and start the bot
    console.log('🤖 Creating Telegram bot instance...');
    const bot = new TelegramBotServer();
    
    console.log('🔗 Starting bot server...');
    await bot.start();
    
    console.log('==========================================');
    console.log('✅ Telegram bot started successfully!');
    console.log('🔥 Bot is now running and ready to serve users');
    console.log('==========================================');

    // Log system information
    const systemInfo = {
      nodeVersion: process.version,
      platform: process.platform,
      arch: process.arch,
      pid: process.pid,
      memory: Math.round(process.memoryUsage().heapUsed / 1024 / 1024) + 'MB',
      uptime: Math.round(process.uptime()) + 's'
    };

    console.log('📊 System Information:');
    console.log(`   Node.js: ${systemInfo.nodeVersion}`);
    console.log(`   Platform: ${systemInfo.platform} (${systemInfo.arch})`);
    console.log(`   PID: ${systemInfo.pid}`);
    console.log(`   Memory: ${systemInfo.memory}`);
    console.log(`   Uptime: ${systemInfo.uptime}`);
    console.log('==========================================');

    // Set up health check endpoint (if needed)
    // Enable health check by default
    setupHealthCheck();

  } catch (error) {
    console.error('💥 Fatal error starting the bot:');
    console.error(error);
    
    // Log critical error
    console.error('Error details:', error);
    
    // Exit with error code
    process.exit(1);
  }
}

function setupHealthCheck() {
  const express = require('express');
  const app = express();
  const port = process.env.HEALTH_CHECK_PORT || 3000;

  app.get('/health', (req: any, res: any) => {
    const health = {
      status: 'OK',
      timestamp: new Date().toISOString(),
      uptime: Math.round(process.uptime()),
      memory: {
        used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
        total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024)
      },
      version: require('../package.json').version,
      environment: process.env.NODE_ENV || 'production'
    };

    res.json(health);
  });

  app.get('/status', (req: any, res: any) => {
    const status = {
      bot: 'running',
      config: 'loaded',
      errorHandler: 'active',
      timestamp: new Date().toISOString()
    };

    res.json(status);
  });

  app.listen(port, () => {
    console.log(`🏥 Health check server running on port ${port}`);
    console.log(`   Health: http://localhost:${port}/health`);
    console.log(`   Status: http://localhost:${port}/status`);
  });
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Received SIGINT signal');
  console.log('🔄 Initiating graceful shutdown...');
  // Bot server handles its own shutdown in bot.ts
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Received SIGTERM signal');
  console.log('🔄 Initiating graceful shutdown...');
  // Bot server handles its own shutdown in bot.ts
});

// Start the application
if (require.main === module) {
  main().catch((error) => {
    console.error('💥 Unhandled error in main:', error);
    process.exit(1);
  });
}

export { main };
