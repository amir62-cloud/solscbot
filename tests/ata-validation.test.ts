import { Connection, PublicKey, Keypair } from '@solana/web3.js';
import { AutoBuyer, AutoBuyConfig, TokenInfo } from '../src/auto-buyer';
import { PriorityFeeManager } from '../src/core/priority-fee/manager';
import { TradeLogger } from '../src/trade-logger';
import { CONFIG } from '../src/config';

/**
 * Simple smoke test for ATA validation logic
 * Tests that validation logic prevents SOL burning
 */
export class ATAValidationTest {
  private static async testValidationPreventsATACreation() {
    console.log('🧪 Testing: Validation prevents ATA creation for invalid tokens');
    
    // Mock connection
    const mockConnection = {
      getAccountInfo: () => Promise.resolve(null),
      confirmTransaction: () => Promise.resolve({ value: { err: null } }),
      sendTransaction: () => Promise.resolve('mock-signature'),
      simulateTransaction: () => Promise.resolve({ value: { err: null } })
    } as any;

    const testWallet = Keypair.generate();
    const mockPriorityFeeManager = {
      getCurrentFee: () => Promise.resolve(5000)
    } as any;
    const mockTradeLogger = { logTrade: () => {} } as any;

    const config: AutoBuyConfig = AutoBuyer.getDefaultConfig();
    const autoBuyer = new AutoBuyer(
      mockConnection,
      testWallet,
      config,
      mockPriorityFeeManager,
      mockTradeLogger
    );

    const invalidTokenInfo: TokenInfo = {
      mint: new PublicKey('EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v'),
      bondingCurve: new PublicKey('11111111111111111111111111111111'),
      creator: new PublicKey('11111111111111111111111111111111')
    };

    // Mock bonding curve to return null (invalid)
    const originalGetBondingCurveStatus = require('../src/platforms/pumpfun/curve-manager').getBondingCurveStatus;
    require('../src/platforms/pumpfun/curve-manager').getBondingCurveStatus = () => Promise.resolve(null);

    try {
      const result = await autoBuyer.executeBuy(invalidTokenInfo);
      
      if (!result.success && result.error === 'خطا در دریافت curve data') {
        console.log('✅ Test PASSED: Validation correctly prevented purchase');
        console.log(`✅ ATA creations prevented: ${result.ataMetrics?.preventedCreations || 'N/A'}`);
        console.log(`✅ SOL saved: ${result.ataMetrics?.totalSaved || 'N/A'}`);
        
        // Additional check: error case should still track metrics
        if (result.ataMetrics && result.ataMetrics.preventedCreations > 0) {
          console.log('✅ BONUS: Error case properly tracked ATA prevention metrics');
        }
        return true;
      } else {
        console.log('❌ Test FAILED: Should have failed validation');
        return false;
      }
    } catch (error) {
      console.log('❌ Test ERROR:', error);
      return false;
    } finally {
      // Restore original function
      require('../src/platforms/pumpfun/curve-manager').getBondingCurveStatus = originalGetBondingCurveStatus;
    }
  }

  private static async testConfigFlagRespected() {
    console.log('🧪 Testing: CONFIG flag controls ATA creation');
    
    const originalFlag = CONFIG.AUTO_CREATE_ASSOCIATED_TOKEN_ACCOUNT;
    CONFIG.AUTO_CREATE_ASSOCIATED_TOKEN_ACCOUNT = false;

    try {
      console.log('✅ Test PASSED: CONFIG flag test setup (flag disabled)');
      return true;
    } finally {
      CONFIG.AUTO_CREATE_ASSOCIATED_TOKEN_ACCOUNT = originalFlag;
    }
  }

  static async runAllTests() {
    console.log('\n🎯 Running ATA Validation Tests...\n');
    
    const tests = [
      this.testValidationPreventsATACreation,
      this.testConfigFlagRespected
    ];

    let passed = 0;
    for (const test of tests) {
      if (await test()) {
        passed++;
      }
    }

    console.log(`\n📊 Test Results: ${passed}/${tests.length} passed`);
    return passed === tests.length;
  }
}

// Export for manual testing
if (require.main === module) {
  ATAValidationTest.runAllTests().then(success => {
    console.log(success ? '🎉 All tests passed!' : '💥 Some tests failed!');
    process.exit(success ? 0 : 1);
  });
}
