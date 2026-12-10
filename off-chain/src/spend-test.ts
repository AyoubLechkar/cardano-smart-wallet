import { MeshWallet, BlockfrostProvider, TxBuilder, mConStr0 } from "@meshsdk/core";
import { smartWalletScript, walletSpendParts } from "@contracts-library/meshjs";

async function main() {
  const provider = new BlockfrostProvider("https://blockfrost1yunfrs8305qg7davr4e.cardano-preprod.blockfrost-m1.dmtr.host/api/v0");

  const wallet = new MeshWallet({
    networkId: 0,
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

  const builder = new TxBuilder({ network: "preprod", provider });

  const walletAddress = "addr_test1wr5wqpd8aa6xt0a8gzyqque7wywf830jjvxwg5yqjlcwhrqhkzk7v";
  const utxos = await provider.fetchAddressUTxOs(walletAddress);
  const walletUtxo = utxos[0];

  const adminKeyHash = "86a15ab31bbc088a3dc4cde5c8d078e8e7c7d52cf74457c90863b2a4";
  const settingsPolicyId = "93b5b51b8bd1c181cf54acd1a3a5918654c83435e4a26d95d0b37884";
  const seed = { txHash: "06d6438c8209343337765003593f4d412a2e0a95f5be481072a3e62c8904a5ff", outputIndex: 1 };

  const walletScript = smartWalletScript({
    seedUtxo: seed,
    settingsPolicy: settingsPolicyId,
    settingsTokenName: "73657474696e6773",
    walletTokenName: "57414c4c4554",
    admin: { kind: "key", hash: adminKeyHash },
  });

  const recipient = await wallet.getChangeAddress();
  const payoutAmount = 2_000_000n;

  // You need the current datum and the settings UTxO
  // For now we use placeholders — we will fill them next
  const walletDatum = {
    spenders: [{ scriptHash: "e8e78b3c472661e06ef71a8520b8e3c267724d5d14b1854c530c5ee4", data: mConStr0([]) }],
    depositors: [],
  };

  console.log("Building spend of 2 ADA...");

  try {
    const parts = walletSpendParts({
      script: walletScript,
      walletUtxo,
      settingsUtxo: walletUtxo, // temporary
      datum: walletDatum,
      payoutAddress: recipient,
      payoutAmount: [{ unit: "lovelace", quantity: payoutAmount.toString() }],
      changeAmount: [{ unit: "lovelace", quantity: "3000000" }], // temporary
      signers: [adminKeyHash],
      spenderScripts: [],
    });

    const tx = await builder.build(parts, { payer: wallet });
    console.log("Transaction built successfully");
  } catch (e: any) {
    console.log("Spend failed:", e.message);
  }
}

main().catch(console.error);