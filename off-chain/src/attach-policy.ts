import { MeshWallet, BlockfrostProvider, TxBuilder, applyParamsToScript, mConStr0, resolveScriptHash } from "@meshsdk/core";
import { walletUpdatePermissionsParts, smartWalletScript } from "@contracts-library/meshjs";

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

  const dailyLimitHash = "b2f96b064cf091d57d09c6f79b0b2ee23f223c860046850d2f7ab140";
  const adminKeyHash = "86a15ab31bbc088a3dc4cde5c8d078e8e7c7d52cf74457c90863b2a4";

  // Recreate the wallet script (same parameters as when we deployed)
  const settingsPolicyId = "93b5b51b8bd1c181cf54acd1a3a5918654c83435e4a26d95d0b37884";
  const seed = { txHash: "06d6438c8209343337765003593f4d412a2e0a95f5be481072a3e62c8904a5ff", outputIndex: 1 };

  const walletScript = smartWalletScript({
    seedUtxo: seed,
    settingsPolicy: settingsPolicyId,
    settingsTokenName: "73657474696e6773",
    walletTokenName: "57414c4c4554",
    admin: { kind: "key", hash: adminKeyHash },
  });

  console.log("Building update with real script...");

  try {
    // Apply parameters to the daily limit script (wallet hash + max per day)
    const appliedDailyLimitScript = applyParamsToScript(
      "5901660101002229800aba2aba1aab9faab9eaab9dab9a9bae0039bad002488888889660026464646644b30013370e900100144c8cc88cdc4994c0040066eb0c040c044c044c038dd51808004d20004004444b30010028800c66002007301300299b80001323322330020020012259800800c00e26464b300133722911000018acc004cdc7a4410000189bad3015002802a026899802002180c001a026375c6026002602a00280a0c8c8cc004004dd5980a980b18099baa30150052259800800c00e26464b300133722911000018acc004cdc7a4410000189bab3016002802a028899802002180c801a028375c6028002602c00280a852f5bded8c02900020064044012601a002601a601c00260146ea800e2b30013370e900300144c8cc89289bad300d001300d300e001300a375400715980099b874801000a264944c030c028dd5001c5900820104020600e6ea8004c028008c024c028004c024004c014dd5004c52689b2b20061",
      [
        "e8e005a7ef7465bfa7408800733e711c93c5f2930ce4508097f0eb8c", // wallet policy ID
        10_000_000, // max 10 ADA per day (change this number if you want)
      ]
    );

    const appliedHash = resolveScriptHash(appliedDailyLimitScript, "V3");
    console.log("Applied script hash:", appliedHash);

    const parts = walletUpdatePermissionsParts({
      script: walletScript,
      walletUtxo,
      newDatum: {
        spenders: [{ 
          scriptHash: appliedHash, 
          data: mConStr0([]) 
        }],
        depositors: [],
      },
      admin: { kind: "key", hash: adminKeyHash },
      registerScripts: [{ 
        code: appliedDailyLimitScript, 
        version: "V3" 
      }],
      deregisterScripts: [],
    });

    const tx = await builder.build(parts, { payer: wallet });
    console.log("Success! Transaction built");

    const signed = await tx.sign();
    const txHash = await tx.submit();
    console.log("Deployed! Tx hash:", txHash);
  } catch (e: any) {
    console.log("Error:", e.message);
  }
}

main().catch(console.error);