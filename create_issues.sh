#!/bin/bash

# GitHub Issues Creation Script
# Run this script to create all identified issues in the GitHub repository

echo "🚀 Creating GitHub Issues for Code Analysis Report"
echo "================================================"

# Check if gh is authenticated
if ! gh auth status &> /dev/null; then
    echo "❌ GitHub CLI not authenticated."
    echo "Please run: gh auth login"
    echo "Then run this script again."
    exit 1
fi

# Issue #1: Critical - Hardcoded API Keys
echo "Creating Issue #1: Hardcoded API Keys..."
gh issue create \
    --title "🚨 CRITICAL: Hardcoded API Keys Security Vulnerability" \
    --body "**Priority**: Critical
**Labels**: security, critical, config

### Description
Hardcoded Helius RPC API key is exposed in the source code, creating a security vulnerability.

### Location
- **File**: \`src/config.ts\`
- **Lines**: 33-34, 44-45

### Problem Code
\`\`\`typescript
const RPC_URL = getEnvVar('RPC_HTTP_LIST', 'https://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f').split(',')[0];
const WS_URL = getEnvVar('RPC_WS_URL', 'wss://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f');
\`\`\`

### Impact
- Security risk with API key exposure
- Potential quota exhaustion and rate limiting
- Unauthorized access to paid RPC services

### Solution
1. Remove hardcoded API keys immediately
2. Use proper environment variable loading without fallback keys
3. Add validation for required environment variables
4. Update .env.example with placeholder values" \
    --label "critical,security,config"

# Issue #2: Critical - Missing IDL File
echo "Creating Issue #2: Missing IDL File..."
gh issue create \
    --title "🚨 CRITICAL: Missing IDL File Import Error" \
    --body "**Priority**: Critical
**Labels**: build, critical, import-error

### Description
Import statement references non-existent JSON file causing build failures.

### Location
- **File**: \`src/idl.ts\`
- **Lines**: 1

### Problem Code
\`\`\`typescript
import idl from './pump-fun-idl.json'; // File doesn't exist
\`\`\`

### Impact
- Build failures
- Runtime errors
- Broken imports throughout the project

### Solution
1. Create the missing \`pump-fun-idl.json\` file
2. Or remove the import and update dependent code
3. Add file existence validation in build process" \
    --label "critical,build,import-error"

# Issue #3: High - Duplicate Constants
echo "Creating Issue #3: Duplicate Constants..."
gh issue create \
    --title "⚠️ HIGH: Duplicate Constant Declarations" \
    --body "**Priority**: High
**Labels**: code-quality, refactor, constants

### Description
Multiple declarations for the same pump.fun program ID creating confusion and maintenance issues.

### Location
- **File**: \`src/config.ts\`
- **Lines**: 22-28

### Problem Code
\`\`\`typescript
export const PUMP_FUN_PROGRAM = new PublicKey(\"6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P\");
export const PUMP_FUN_PROGRAM_ID = PUMP_FUN_PROGRAM;
export const PROGRAM_ID = PUMP_FUN_PROGRAM;
export const BONDING_CURVE_PROGRAM = PUMP_FUN_PROGRAM;
\`\`\`

### Impact
- Code confusion and maintenance difficulties
- Potential inconsistencies
- Increased bundle size

### Solution
1. Consolidate to single constant declaration
2. Use descriptive, consistent naming
3. Update all references throughout codebase" \
    --label "high,code-quality,refactor"

# Issue #4: High - Unsafe Base64 Validation
echo "Creating Issue #4: Unsafe Base64 Validation..."
gh issue create \
    --title "⚠️ HIGH: Unsafe Base64 Validation Logic" \
    --body "**Priority**: High
**Labels**: security, validation, wallet

### Description
Incomplete Base64 validation logic that may allow invalid private keys to pass validation.

### Location
- **File**: \`src/wallet-manager.ts\`
- **Lines**: 90-95

### Problem Code
\`\`\`typescript
private isBase64(str: string): boolean {
  try {
    const buffer = Buffer.from(str, 'base64');
    return buffer.length === 64 && Buffer.from(buffer.toString('base64'), 'base64').equals(buffer);
  } catch {
    return false;
  }
}
\`\`\`

### Impact
- Potential security vulnerabilities
- Invalid wallet loading
- Runtime errors with malformed keys

### Solution
1. Implement proper Base64 validation
2. Add additional format checks
3. Improve error handling and logging" \
    --label "high,security,validation"

# Issue #5: High - Incorrect Creator Fallback
echo "Creating Issue #5: Incorrect Creator Fallback..."
gh issue create \
    --title "⚠️ HIGH: Incorrect Creator Fallback Logic" \
    --body "**Priority**: High
**Labels**: logic-error, creator-detection, pump-fun

### Description
Creator detection falls back to system program address which is incorrect and will cause transaction failures.

### Location
- **File**: \`src/core/pubkeys.ts\`
- **Lines**: 180-190

### Problem Code
\`\`\`typescript
// Fallback to system program
return new PublicKey('11111111111111111111111111111111'); // Wrong fallback
\`\`\`

### Impact
- Transaction failures
- Incorrect creator vault calculations
- Buy instruction failures

### Solution
1. Implement proper creator detection fallback
2. Add validation before returning creator address
3. Handle edge cases appropriately" \
    --label "high,logic-error,pump-fun"

# Issue #6: High - Inconsistent Discriminator Values
echo "Creating Issue #6: Inconsistent Discriminator Values..."
gh issue create \
    --title "⚠️ HIGH: Inconsistent Discriminator Values" \
    --body "**Priority**: High
**Labels**: transaction, discriminator, pump-fun

### Description
Different discriminator values used in the same file for buy instructions, leading to potential transaction failures.

### Location
- **File**: \`src/platforms/pumpfun/instruction-builder.ts\`
- **Lines**: 55, 210

### Problem Code
\`\`\`typescript
// Line 55
discriminator.writeBigUInt64LE(BigInt(\"4631303335463105766\"), 0);
// Line 210  
const discriminatorValue = BigInt('12502976635542562355'); // Different value
\`\`\`

### Impact
- Transaction failures
- Inconsistent instruction building
- Wasted gas fees

### Solution
1. Use consistent discriminator value throughout
2. Create single source of truth for discriminator
3. Validate against successful transactions" \
    --label "high,transaction,discriminator"

echo "✅ All critical and high priority issues created!"
echo "📋 Please check your GitHub repository Issues tab"
echo ""
echo "To create remaining medium and low priority issues, run:"
echo "bash create_remaining_issues.sh"
