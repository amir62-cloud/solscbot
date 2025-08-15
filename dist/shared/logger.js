"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.logger = void 0;
var LogLevel;
(function (LogLevel) {
    LogLevel[LogLevel["DEBUG"] = 0] = "DEBUG";
    LogLevel[LogLevel["INFO"] = 1] = "INFO";
    LogLevel[LogLevel["WARN"] = 2] = "WARN";
    LogLevel[LogLevel["ERROR"] = 3] = "ERROR";
})(LogLevel || (LogLevel = {}));
class Logger {
    constructor() {
        this.currentLevel = LogLevel.INFO;
    }
    setLevel(level) {
        this.currentLevel = LogLevel[level.toUpperCase()];
    }
    debug(message, meta) {
        if (this.currentLevel <= LogLevel.DEBUG) {
            this.log('DEBUG', message, meta, '🔍');
        }
    }
    info(message, meta) {
        if (this.currentLevel <= LogLevel.INFO) {
            this.log('INFO', message, meta, '📋');
        }
    }
    warn(message, meta) {
        if (this.currentLevel <= LogLevel.WARN) {
            this.log('WARN', message, meta, '⚠️');
        }
    }
    error(message, meta) {
        if (this.currentLevel <= LogLevel.ERROR) {
            this.log('ERROR', message, meta, '❌');
        }
    }
    log(level, message, meta, emoji) {
        const timestamp = new Date().toISOString();
        const prefix = `${emoji} [${timestamp}] ${level}:`;
        if (meta) {
            console.log(`${prefix} ${message}`, meta);
        }
        else {
            console.log(`${prefix} ${message}`);
        }
    }
    // Trading specific logging methods
    tradeStarted(tokenAddress, amount) {
        this.info(`🚀 Trade started`, { tokenAddress, amount });
    }
    tradeCompleted(tokenAddress, profit, signature) {
        this.info(`✅ Trade completed`, { tokenAddress, profit, signature });
    }
    tradeFailed(tokenAddress, error) {
        this.error(`💥 Trade failed`, { tokenAddress, error });
    }
    rpcStatus(isConnected, endpoint) {
        if (isConnected) {
            this.info(`🟢 RPC connected`, { endpoint });
        }
        else {
            this.warn(`🔴 RPC disconnected`, { endpoint });
        }
    }
    positionUpdate(positionId, state, meta) {
        this.debug(`📊 Position update`, { positionId, state, ...meta });
    }
}
// Export singleton instance
exports.logger = new Logger();
// Set log level from environment
const logLevel = process.env.LOG_LEVEL?.toLowerCase();
if (logLevel) {
    exports.logger.setLevel(logLevel);
}
//# sourceMappingURL=logger.js.map