# Issue Template Collection

## How to create issues:

Copy each section below as a separate GitHub issue.

---

## Issue #1: 🚨 CRITICAL - Hardcoded API Keys Security Vulnerability

**Priority**: Critical
**Labels**: security, critical, config
**Assignee**: @developer

### Description
Hardcoded Helius RPC API key is exposed in the source code, creating a security vulnerability.

### Location
- **File**: `src/config.ts`
- **Lines**: 33-34, 44-45

### Problem Code
```typescript
const RPC_URL = getEnvVar('RPC_HTTP_LIST', 'https://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f').split(',')[0];
const WS_URL = getEnvVar('RPC_WS_URL', 'wss://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f');
```

### Impact
- Security risk with API key exposure
- Potential quota exhaustion and rate limiting
- Unauthorized access to paid RPC services

### Solution
1. Remove hardcoded API keys immediately
2. Use proper environment variable loading without fallback keys
3. Add validation for required environment variables
4. Update .env.example with placeholder values

---

## Issue #2: 🚨 CRITICAL - Missing IDL File Import Error

**Priority**: Critical
**Labels**: build, critical, import-error
**Assignee**: @developer

### Description
Import statement references non-existent JSON file causing build failures.

### Location
- **File**: `src/idl.ts`
- **Lines**: 1

### Problem Code
```typescript
import idl from './pump-fun-idl.json'; // File doesn't exist
```

### Impact
- Build failures
- Runtime errors
- Broken imports throughout the project

### Solution
1. Create the missing `pump-fun-idl.json` file
2. Or remove the import and update dependent code
3. Add file existence validation in build process

---

## Issue #3: ⚠️ HIGH - Duplicate Constant Declarations

**Priority**: High
**Labels**: code-quality, refactor, constants
**Assignee**: @developer

### Description
Multiple declarations for the same pump.fun program ID creating confusion and maintenance issues.

### Location
- **File**: `src/config.ts`
- **Lines**: 22-28

### Problem Code
```typescript
export const PUMP_FUN_PROGRAM = new PublicKey("6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P");
export const PUMP_FUN_PROGRAM_ID = PUMP_FUN_PROGRAM;
export const PROGRAM_ID = PUMP_FUN_PROGRAM;
export const BONDING_CURVE_PROGRAM = PUMP_FUN_PROGRAM;
```

### Impact
- Code confusion and maintenance difficulties
- Potential inconsistencies
- Increased bundle size

### Solution
1. Consolidate to single constant declaration
2. Use descriptive, consistent naming
3. Update all references throughout codebase

---

## Issue #4: ⚠️ HIGH - Unsafe Base64 Validation Logic

**Priority**: High
**Labels**: security, validation, wallet
**Assignee**: @developer

### Description
Incomplete Base64 validation logic that may allow invalid private keys to pass validation.

### Location
- **File**: `src/wallet-manager.ts`
- **Lines**: 90-95

### Problem Code
```typescript
private isBase64(str: string): boolean {
  try {
    const buffer = Buffer.from(str, 'base64');
    return buffer.length === 64 && Buffer.from(buffer.toString('base64'), 'base64').equals(buffer);
  } catch {
    return false;
  }
}
```

### Impact
- Potential security vulnerabilities
- Invalid wallet loading
- Runtime errors with malformed keys

### Solution
1. Implement proper Base64 validation
2. Add additional format checks
3. Improve error handling and logging

---

## Issue #5: ⚠️ HIGH - Incorrect Creator Fallback Logic

**Priority**: High
**Labels**: logic-error, creator-detection, pump-fun
**Assignee**: @developer

### Description
Creator detection falls back to system program address which is incorrect and will cause transaction failures.

### Location
- **File**: `src/core/pubkeys.ts`
- **Lines**: 180-190

### Problem Code
```typescript
// Fallback to system program
return new PublicKey('11111111111111111111111111111111'); // Wrong fallback
```

### Impact
- Transaction failures
- Incorrect creator vault calculations
- Buy instruction failures

### Solution
1. Implement proper creator detection fallback
2. Add validation before returning creator address
3. Handle edge cases appropriately

---

## Issue #6: ⚠️ HIGH - Inconsistent Discriminator Values

**Priority**: High
**Labels**: transaction, discriminator, pump-fun
**Assignee**: @developer

### Description
Different discriminator values used in the same file for buy instructions, leading to potential transaction failures.

### Location
- **File**: `src/platforms/pumpfun/instruction-builder.ts`
- **Lines**: 55, 210

### Problem Code
```typescript
// Line 55
discriminator.writeBigUInt64LE(BigInt("4631303335463105766"), 0);
// Line 210  
const discriminatorValue = BigInt('12502976635542562355'); // Different value
```

### Impact
- Transaction failures
- Inconsistent instruction building
- Wasted gas fees

### Solution
1. Use consistent discriminator value throughout
2. Create single source of truth for discriminator
3. Validate against successful transactions

---

## Issue #7: 🔧 MEDIUM - Missing Error Handling in Wallet Manager

**Priority**: Medium
**Labels**: error-handling, wallet, robustness
**Assignee**: @developer

### Description
No proper error handling for invalid private key formats in wallet loading.

### Location
- **File**: `src/wallet-manager.ts`
- **Lines**: 49-55

### Impact
- Runtime crashes with invalid keys
- Poor user experience
- Difficult debugging

### Solution
1. Add comprehensive format validation
2. Provide clear error messages
3. Implement graceful error handling

---

## Issue #8: 🔧 MEDIUM - Synchronous File Operations

**Priority**: Medium
**Labels**: performance, async, file-io
**Assignee**: @developer

### Description
Using synchronous file operations that block the main thread.

### Location
- **File**: `src/trade-logger.ts`
- **Lines**: 280-290

### Impact
- Performance degradation
- Blocked event loop
- Poor user experience

### Solution
1. Replace with async file operations
2. Implement proper error handling
3. Add file locking if needed

---

## Issue #9: 🔧 MEDIUM - Memory Leak Potential

**Priority**: Medium
**Labels**: memory-leak, cleanup, event-listeners
**Assignee**: @developer

### Description
Missing cleanup for event listeners and intervals that may cause memory leaks.

### Location
- **File**: `src/pump-bot.ts`
- **Lines**: 200-220

### Impact
- Memory leaks over time
- Performance degradation
- Resource exhaustion

### Solution
1. Add proper cleanup in stop() method
2. Clear all intervals and event listeners
3. Implement resource management

---

## Issue #10: 🐛 LOW - Empty Implementation Files

**Priority**: Low
**Labels**: cleanup, structure, implementation
**Assignee**: @developer

### Description
Empty files that serve no purpose and confuse project structure.

### Location
- **Files**: `src/platforms/pumpfun/index.ts`, `src/utils/account-validator.ts`

### Impact
- Confusing project structure
- Potential import errors
- Maintenance overhead

### Solution
1. Implement required functionality
2. Or remove unnecessary files
3. Update import statements accordingly
