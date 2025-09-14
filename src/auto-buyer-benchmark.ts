// src/auto-buyer-benchmark.ts
import { Connection, Keypair, PublicKey } from "@solana/web3.js";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import bs58 from "bs58";
 
import { AutoBuyer, AutoBuyConfig } from "./auto-buyer";
import { PriorityFeeManager } from "./core/priority-fee/manager";
import { TradeLogger } from "./trade-logger";
import { getRequiredAddressesForBuy } from "./core/pubkeys"; // <-- important

dotenv.config();

const RPC_URL = process.env.SOLANA_RPC_URL || "https://api.mainnet-beta.solana.com";

async function main() {
  const walletFilePath = path.join(process.cwd(), 'wallet-private-key.json');
  if (!fs.existsSync(walletFilePath)) {
    console.error("❌ wallet-private-key.json file not found");
    return;
  }



  const privateKeyArray = JSON.parse(fs.readFileSync(walletFilePath, 'utf8'));
  const connection = new Connection(RPC_URL, "confirmed");
  const wallet = Keypair.fromSecretKey(new Uint8Array(privateKeyArray));
  console.log("✅ Wallet loaded:", wallet.publicKey.toBase58());

  // config مطابق AutoBuyConfig
  const config: AutoBuyConfig = {
    buyAmountSol: 0.001,
    maxSlippage: 0.03,
    maxRetries: 2,
    stabilizationDelay: 2000,
    usePriorityFee: true,
  };

  const priorityFeeManager = new PriorityFeeManager(
    connection,
    true,   // enableDynamicFee
    false,  // enableFixedFee
    0,      // fixedFeeLamports
    5000,   // maxPriorityFeeLamports
    5000    // refreshIntervalMs
  );
  const tradeLogger = new TradeLogger();
  const autoBuyer = new AutoBuyer(connection, wallet, config, priorityFeeManager, tradeLogger);

  // --- تنظیم mint تست (این را با mint واقعی جایگزین کن) ---
  const testMint = new PublicKey("So11111111111111111111111111111111111111112"); // جایگزین کن با mint واقعی یا mint از تراکنش
  console.log("📌 Testing mint:", testMint.toBase58());
 // check the keypair console.log("SISISISISISISISISISIISISISISISISI",wallet)
  // 1) چک کن کیف پول به اندازه کافی SOL داشته باشه
  const lamports = await connection.getBalance(wallet.publicKey);
  console.log(`🏦 Wallet balance: ${lamports} lamports (${lamports / 1e9} SOL)`);
  if (lamports < 2_500_000 /* ~0.0025 SOL */) {
    console.warn("⚠️ Wallet balance low — fund wallet to avoid ATA/createAccount failures.");
  }

  try {
    // 2) تلاش کن آدرس‌های مورد نیاز برای خرید را استخراج کنی
    // توجه: getRequiredAddressesForBuy(connection, mint, creator, walletPubkey)
    // اگر creator را نداری می‌توانی همان creator=wallet.publicKey (fallback) قرار دهی ولی بهتر است creator واقعی را از curve یا تراکنش استخراج کنید.
    const assumedCreator = wallet.publicKey; // fallback — بهتر است creator واقعی جایگزین شود
    console.log("🔍 Fetching required addresses for buy (using fallback creator)...");
    const addresses = await getRequiredAddressesForBuy(connection, testMint, assumedCreator, wallet.publicKey);

    console.log("✅ Addresses fetched:");
    console.log("  bondingCurve:", addresses.bondingCurve?.toBase58());
    console.log("  associatedBondingCurve:", addresses.associatedBondingCurve?.toBase58());
    console.log("  any other:", Object.keys(addresses).map(k => `${k}:${(addresses as any)[k]?.toBase58?.() ?? (addresses as any)[k]}`).join(", "));

    // validate bondingCurve
    if (!addresses.bondingCurve || addresses.bondingCurve.toString() === PublicKey.default.toString()) {
      throw new Error("Invalid bonding curve resolved");
    }

    // 3) حالا buyTokenEnhanced را با آدرس‌های معتبر صدا بزن
    const result = await autoBuyer.buyTokenEnhanced(
      testMint,
      addresses.bondingCurve,
      addresses.associatedBondingCurve ?? addresses.bondingCurve,
      assumedCreator,
      config.buyAmountSol,
      config.maxSlippage
    );

    console.log("✅ AutoBuyResult:", result);

    if (result.success && result.signature) {
      const conf = await connection.confirmTransaction(result.signature, "confirmed");
      console.log("🔎 Confirmation:", conf);
    } else {
      console.warn("⚠️ Buy did not succeed:", result.error);
    }
  } catch (err) {
    console.error("❌ Benchmark error:", err);
  }
}

main().catch(e => {
  console.error("Fatal:", e);
});
