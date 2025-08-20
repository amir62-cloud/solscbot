# SRC Report

This report lists all files under `src/`, what they do, and notable changes introduced during recent iterations.

## Files

- `bot-manager.ts`
  - Purpose: Orchestrates detection -> execution, manages multiple wallets, concurrency (parallel/sequential), emits trade events.
  - Key APIs: `start()`, `stop()`, `handleDetectedToken()`, `getStatus()`, `updateConfig()`.
  - Change: Replaced Anchor BN with `bn.js` import for consistency across the project.

- `config.ts`
  - Purpose: Centralized configuration + RPC endpoints; reads from env.
  - Change: Fixed env flag to `AUTO_TRADE_ENABLED` to match actual usage; ensured Helius default via `SOLANA_RPC_URL`.

- `connection.ts`
  - Purpose: Simple `ConnectionManager` singleton to manage a single RPC `Connection`.
  - Behavior: `getInstance().getConnection()` returns a memoized web3 connection with `commitment: 'confirmed'`.

- `enhanced-detector.ts`
  - Purpose: High-speed token detection via `solana logs` CLI stream; extracts mints around `Instruction: Create` logs.
  - Changes:
    - Improved parsing to look for `Program log: Instruction: Create` then scan the next lines for `Program data:`.
    - Added robust regex scan fallback across surrounding lines for probable public keys.
    - Added logging for extraction phases; better error visibility.

- `error-handler.ts`
  - Purpose: Centralized error helpers (logging/normalization). No structural changes.

- `index.ts`
  - Purpose: Main entry. Wires `EnhancedTokenDetector` to `BotManager`, adds periodic stats, and graceful shutdown.
  - Changes: Added timing logger and auto-run `main().catch(console.error)` to ensure CLI entry works.

- `pump-executor.ts`
  - Purpose: Build and send Pump.fun buy transactions.
  - Changes:
    - Switched to raw transaction path (no Anchor send) for reliability.
    - Kept Anchor types out; using `bn.js` for arithmetic.
    - Added manual `createBuyInstruction` with discriminator and account metas.
    - Confirmed transaction via `confirmTransaction` and returned signature + rough token estimate.

- `pump-fun-idl.json`
  - Purpose: IDL-like structure for discriminators and accounts (for reference in raw approach).
  - Change: Added full instruction/account shapes to match buy/create flows.

- `pump-fun-idl.ts`
  - Purpose: Exposes IDL JSON and program addresses. Importing JSON and exposing `PUMP_FUN_PROGRAM_ID`.
  - Change: Restored minimal version to avoid duplication and type issues.

- `types.ts`
  - Purpose: Shared types and interfaces for stats, orchestrator, etc. No structural change.

- `wallet-manager.ts`
  - Purpose: Manages encrypted wallets and provides keypairs/signature providers.
  - Notes: Provides `getKeypairs()` with env fallback `SOLANA_PRIVATE_KEY` for dev.

## Notable Missteps and Fixes

- Temporary helper files were added (`create-keypair.ts`, `quick-test.ts`, `simulation-test.ts`, `real-buy-test.ts`, `check-wallet.ts`). These are removed now.
- RPC env defaults were using `YOUR_API_KEY`; switched to environment-driven `SOLANA_RPC_URL`.
- Mixed BN sources across files; normalized to `bn.js`.
- Avoided Anchor `Program` send path to prevent IDL mismatch issues; raw Ix building is used with explicit metas.

## Current Run Path

- Build: `npm run build`
- Run: `npm start` (uses `dist/main.js` which imports and runs `main()` from `index.js`).
- Environment:
  - `SOLANA_RPC_URL` (e.g., Helius mainnet)
  - `SOLANA_PRIVATE_KEY` (comma-separated 64-byte array) or `~/.config/solana/id.json`
  - Optional: `AUTO_TRADE_ENABLED=false`, `SIMULATION_MODE=true`, `DRY_RUN=true` for safe mode.

## Known Limitations

- `createBuyInstruction` account ordering and discriminator are based on current understanding; if Pump.fun updates, this must be revisited.
- `EnhancedTokenDetector` depends on `solana` CLI being installed and in PATH.
- Token out calculation is simplified after raw buy; consider on-chain read for accurate numbers.
