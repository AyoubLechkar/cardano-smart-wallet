import { MeshWallet, BlockfrostProvider, TxBuilder, resolvePaymentKeyHash } from "@meshsdk/core";
import { buildDeploySmartWalletTx } from "./contract.js";

async function main() {
  const provider = new BlockfrostProvider("https://blockfrost1yunfrs8305qg7davr4e.cardano-preprod.blockfrost-m1.dmtr.host/api/v0");
  const wallet = new MeshWallet({
    networkId: 0, // 0 = testnet / preprod
    fetcher: provider,
    submitter: provider,
    key: {
      type: "mnemonic",
      words: [
        "viable", "crew", "spirit", "final", "orphan", "basic",
        "field", "recipe", "pen", "fringe", "boat", "capable",
        "issue", "taxi", "twenty", "tomorrow", "beach", "cart",
        "broccoli", "brass", "any", "cliff", "debate", "zebra"
        ],
    },
  });

  const adminKeyHash = await wallet.getChangeAddress(); // temporary, we will fix later
  console.log("Admin address:", adminKeyHash);

  const builder = new TxBuilder({ network: "preprod", provider });

  const address = await wallet.getChangeAddress();
  const keyHash = resolvePaymentKeyHash(address);
  console.log("Your key hash:", keyHash);

  const tx = await buildDeploySmartWalletTx(builder, wallet, keyHash);
  console.log("Transaction built successfully");

  // Uncomment later to sign & submit
  const signed = await tx.sign();
  const txHash = await tx.submit();
  console.log("Deployed:", txHash);
}

main().catch(console.error);