
import {
  MeshWallet,
  BlockfrostProvider,
  TxBuilder,
  applyParamsToScript,
  resolveScriptHash,
  collateral,
} from "@meshsdk/core";

import {
  smartWalletScript,
  lovelaceSpendingPeriodLimitScript,
  spendingPeriodStateToData,
  walletUpdatePermissionsParts,
} from "@contracts-library/meshjs";

import { readFileSync } from "node:fs";

async function main() {
  const mnemonic = process.env.WALLET_MNEMONIC?.trim().split(/\s+/);

  if (!mnemonic || mnemonic.length !== 24) {
    throw new Error("WALLET_MNEMONIC must contain 24 words.");
  }

  const provider = new BlockfrostProvider(
    "https://blockfrost1yunfrs8305qg7davr4e.cardano-preprod.blockfrost-m1.dmtr.host/api/v0"
  );

  const builder = new TxBuilder({
    network: "preprod",
    provider,
  });

  const wallet = new MeshWallet({
    networkId: 0,
    fetcher: provider,
    submitter: provider,
    key: {
      type: "mnemonic",
      words: mnemonic,
    },
  });

  const paymentAddress = await wallet.getChangeAddress();
  const paymentUtxos = await provider.fetchAddressUTxOs(paymentAddress);

  const walletAddress =
    "addr_test1wr5wqpd8aa6xt0a8gzyqque7wywf830jjvxwg5yqjlcwhrqhkzk7v";

  const utxos = await provider.fetchAddressUTxOs(walletAddress);

  const walletNftUnit =
    "e8e005a7ef7465bfa7408800733e711c93c5f2930ce4508097f0eb8c57414c4c4554";

  const walletUtxo = utxos.find((u) =>
    u.output.amount.some((a) => a.unit === walletNftUnit)
  );

  if (!walletUtxo) {
    throw new Error("Smart wallet UTxO not found.");
  }

  console.log("Smart wallet UTxO found.");

  const collateralCandidates = paymentUtxos.filter(
    (u) =>
      u.output.amount.length === 1 &&
      u.output.amount[0].unit === "lovelace"
  );

  if (collateralCandidates.length === 0) {
    throw new Error("No ADA-only collateral UTxO found.");
  }

  const collateralUtxo = [...collateralCandidates].sort(
    (a, b) =>
      Number(
        BigInt(a.output.amount[0].quantity) -
          BigInt(b.output.amount[0].quantity)
      )
  )[0];

  const adminKeyHash =
    "86a15ab31bbc088a3dc4cde5c8d078e8e7c7d52cf74457c90863b2a4";

  const settingsPolicyId =
    "93b5b51b8bd1c181cf54acd1a3a5918654c83435e4a26d95d0b37884";

  const walletScriptHash =
    "e8e005a7ef7465bfa7408800733e711c93c5f2930ce4508097f0eb8c";

  const walletScript = smartWalletScript({
    seedUtxo: {
      txHash:
        "06d6438c8209343337765003593f4d412a2e0a95f5be481072a3e62c8904a5ff",
      outputIndex: 1,
    },
    settingsPolicy: settingsPolicyId,
    settingsTokenName: "73657474696e6773",
    walletTokenName: "57414c4c4554",
    admin: {
      kind: "key",
      hash: adminKeyHash,
    },
  });

  // Reconstruct the exact original compiled script from attach-policy.ts.
  const attachPolicySource = readFileSync("./src/attach-policy.ts", "utf8");

  const match = attachPolicySource.match(
    /applyParamsToScript\(\s*("(?:[^"\\]|\\.)*")/s
  );

  if (!match) {
    throw new Error(
      "Could not find the original compiled script in attach-policy.ts."
    );
  }

  const originalCompiledCode = JSON.parse(match[1]);

  const oldDailyLimitScript = {
    code: applyParamsToScript(originalCompiledCode, [
      walletScriptHash,
      10_000_000,
    ]),
    version: "V3" as const,
  };

  const oldHash = resolveScriptHash(
    oldDailyLimitScript.code,
    oldDailyLimitScript.version
  );

  const expectedOldHash =
    "e8e78b3c472661e06ef71a8520b8e3c267724d5d14b1854c530c5ee4";

  console.log("Reconstructed old hash:", oldHash);

  if (oldHash !== expectedOldHash) {
    throw new Error(
      "Old script hash mismatch. STOP: do not submit this transaction."
    );
  }

  console.log("Old script hash verified.");

  // Create the new 10 ADA per 24-hour-period script.
  const periodLimitScript = lovelaceSpendingPeriodLimitScript({
    wallet: {
      kind: "script",
      hash: walletScriptHash,
    },
    walletTokenName: "57414c4c4554",
    interval: 86_400_000,
    maxSpend: 10_000_000,
  });

  const newHash = resolveScriptHash(
    periodLimitScript.code,
    periodLimitScript.version
  );

  console.log("New period-limit hash:", newHash);

  const newDatum = {
    spenders: [
      {
        scriptHash: newHash,
        data: spendingPeriodStateToData({
          period: 0,
          accSpend: 0,
        }),
      },
    ],
    depositors: [],
  };

  console.log("Preparing permission update...");

  const parts = walletUpdatePermissionsParts({
    script: walletScript,
    walletUtxo,
    newDatum,
    admin: {
      kind: "key",
      hash: adminKeyHash,
    },
    registerScripts: [periodLimitScript],
    deregisterScripts: [oldDailyLimitScript],
  });

  const tx = await builder.build(
    [
      ...parts,
      collateral({
        utxo: collateralUtxo,
      }),
    ],
    {
      payer: wallet,
      canSelect: (candidate) =>
        candidate.txHash !== collateralUtxo.input.txHash ||
        candidate.outputIndex !== collateralUtxo.input.outputIndex,
      topUpCollateral: false,
    }
  );

  console.log("Permission update transaction built.");
  console.log("Fee:", tx.fee);

  await tx.sign();

  console.log("Signed. Submitting permission update...");

  const submitted = await tx.submit({
    submitter: wallet,
  });

  console.log("Permission update submitted:", submitted.txHash);
  console.log("Wait for confirmation before spending.");
}

main().catch((e) => {
  console.error("Update failed:", e.message);
});
