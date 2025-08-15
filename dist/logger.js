"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.logger = exports.Logger = void 0;
class Logger {
    constructor(logLevel = 'INFO', enableFileLogging = false) {
        this.logFile = 'trades.log';
        this.logLevel = 'INFO';
        this.enableFileLogging = false;
        this.logLevel = logLevel;
        this.enableFileLogging = enableFileLogging;
    }
    formatMessage(level, message, data) {
        const timestamp = new Date().toISOString();
        const dataStr = data ? ` | Data: ${JSON.stringify(data)}` : '';
        return `[${timestamp}] [${level}] ${message}${dataStr}`;
    }
    shouldLog(level) {
        const levels = {
            TRACE: 0,
            DEBUG: 1,
            INFO: 2,
            WARN: 3,
            ERROR: 4
        };
        return levels[level] >= levels[this.logLevel];
    }
    trace(message, data) {
        if (!this.shouldLog('TRACE'))
            return;
        const formatted = this.formatMessage('TRACE', message, data);
        console.log(formatted);
        this.writeToFile(formatted);
    }
    debug(message, data) {
        if (!this.shouldLog('DEBUG'))
            return;
        const formatted = this.formatMessage('DEBUG', message, data);
        console.log(formatted);
        this.writeToFile(formatted);
    }
    info(message, data) {
        if (!this.shouldLog('INFO'))
            return;
        const formatted = this.formatMessage('INFO', message, data);
        console.log(formatted);
        this.writeToFile(formatted);
    }
    warn(message, data) {
        if (!this.shouldLog('WARN'))
            return;
        const formatted = this.formatMessage('WARN', message, data);
        console.warn(formatted);
        this.writeToFile(formatted);
    }
    error(message, data) {
        if (!this.shouldLog('ERROR'))
            return;
        const formatted = this.formatMessage('ERROR', message, data);
        console.error(formatted);
        this.writeToFile(formatted);
    }
    logTrade(trade) {
        const formatted = this.formatMessage('TRADE', 'Trade executed', trade);
        console.log(formatted);
        this.writeToFile(formatted);
    }
    writeToFile(message) {
        if (!this.enableFileLogging)
            return;
        // در محیط واقعی، اینجا به فایل می‌نویسیم
        // برای اکنون فقط در console نمایش می‌دهیم
        // fs.appendFileSync(this.logFile, message + '\n');
    }
    setLogLevel(level) {
        this.logLevel = level;
    }
    enableFileOutput(enabled) {
        this.enableFileLogging = enabled;
    }
}
exports.Logger = Logger;
// Export default instance
exports.logger = new Logger('INFO', false);
//# sourceMappingURL=logger.js.map