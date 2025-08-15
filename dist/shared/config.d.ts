import { StartupConfig, IConfigService } from '../types/index';
declare class ConfigService implements IConfigService {
    private cachedConfig;
    getConfig(): StartupConfig;
    updateConfig(newConfig: Partial<StartupConfig>): void;
    validateConfig(config?: StartupConfig): boolean;
    clearCache(): void;
}
export declare const configService: ConfigService;
export declare function getConfig(): StartupConfig;
export declare function validateEnvironment(): void;
export {};
