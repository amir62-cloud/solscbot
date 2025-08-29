# Unified Configuration Architecture

## Overview
This project uses a unified configuration approach where both the main sniper bot and the Telegram bot UI share the same environment variables from a single `.env` file located in the project root.

## Architecture Benefits
1. **Single Source of Truth**: All configuration is centralized in one place
2. **Consistency**: Both components use the same settings (RPC URLs, trading params, etc.)
3. **Maintainability**: Easier to manage and update configurations
4. **No Duplication**: Eliminates configuration drift between components

## Configuration Structure

### Main .env File (`/root/solana-sniper-bot-v2/.env`)
Contains all configuration for both:
- ✅ Core Solana configuration (RPC, private keys)
- ✅ Trading parameters (amounts, slippage, limits)
- ✅ Bot behavior settings
- ✅ Telegram bot configuration
- ✅ Security settings
- ✅ External API configurations

### Telegram Bot Configuration
The Telegram bot (`telegram-bot/src/index.ts`) loads the main `.env` file using:
```typescript
dotenv.config({ path: path.join(__dirname, '../../.env') });
```

## Configuration Sections

### 🔧 Core Solana Configuration
- `SOLANA_PRIVATE_KEY`: Main wallet private key
- `RPC_HTTP_LIST`: Helius RPC endpoint
- `RPC_WS_URL`: WebSocket RPC endpoint
- `COMMITMENT_LEVEL`: Transaction confirmation level

### 💰 Trading Configuration
- `TRADE_AMOUNT`: Default trade amount
- `MAX_SLIPPAGE`: Maximum allowed slippage
- `PRIORITY_FEE`: Priority fee for transactions
- `MAX_TRADES_PER_DAY`: Daily trading limit

### 🤖 Telegram Bot Settings
- `TELEGRAM_BOT_TOKEN`: Bot token from @BotFather
- `ADMIN_IDS`: Comma-separated admin user IDs
- `RATE_LIMITING_ENABLED`: Enable/disable rate limiting
- `MAINTENANCE_MODE`: Enable maintenance mode

### 🔐 Security Settings
- `ENCRYPTION_KEY`: For data encryption
- `JWT_SECRET`: For JWT token signing
- `LOG_LEVEL`: Logging verbosity

## Environment Variables Priority
1. System environment variables (highest priority)
2. `.env` file in project root
3. Default values in code (lowest priority)

## Development Workflow
1. Copy `.env.example` to `.env` (if not exists)
2. Update required values (especially `TELEGRAM_BOT_TOKEN`)
3. Both components automatically use the unified configuration
4. No need to maintain separate config files

## Security Notes
- Never commit `.env` file to version control
- Use different keys for production and development
- Rotate API keys regularly
- Keep admin IDs confidential
