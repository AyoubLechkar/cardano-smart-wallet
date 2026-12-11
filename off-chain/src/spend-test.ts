import {
  MeshWallet,
  BlockfrostProvider,
  TxBuilder,
  mConStr0,
  applyParamsToScript,
  output,
  collateral,
} from "@meshsdk/core";

import {
  smartWalletScript,
  walletSpendParts,
} from "@contracts-library/meshjs";

import { readFileSync } from "node:fs";

async function main() {
  const mnemonic = process.env.WALLET_MNEMONIC?.trim().split(/\s+/);

  if (!mnemonic || mnemonic.length !== 24) {
    throw new Error("Set WALLET_MNEMONIC to your 24-word test wallet mnemonic.");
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

  const paymentUtxos =
    await provider.fetchAddressUTxOs(paymentAddress);

  // STAGE 1: Split the payment UTxO if necessary.
  if (paymentUtxos.length === 1) {
    console.log("Splitting payment UTxO...");

    const splitTx = await builder.build(
      output({
        address: paymentAddress,
        value: {
          lovelace: 5_000_000n,
        },
      }),
      {
        payer: wallet,
      }
    );

    console.log("Fee:", splitTx.fee);

    await splitTx.sign();

    const submitted = await splitTx.submit({
      submitter: wallet,
    });

    console.log("Split transaction submitted:", submitted.txHash);
    console.log("Wait for confirmation, then run again.");

    return;
  }

  if (paymentUtxos.length < 2) {
    throw new Error("Not enough payment UTxOs.");
  }

  // Select the smallest ADA-only UTxO for collateral.
  const collateralCandidates = paymentUtxos.filter(
    (u) =>
      u.output.amount.length === 1 &&
      u.output.amount[0].unit === "lovelace"
  );

  if (collateralCandidates.length === 0) {
    throw new Error("No ADA-only UTxO available for collateral.");
  }

  const collateralUtxo = [...collateralCandidates].sort(
    (a, b) =>
      Number(
        BigInt(a.output.amount[0].quantity) -
        BigInt(b.output.amount[0].quantity)
      )
  )[0];

  // Fetch smart wallet and settings UTxOs.
  const walletAddress =
    "addr_test1wr5wqpd8aa6xt0a8gzyqque7wywf830jjvxwg5yqjlcwhrqhkzk7v";

  const settingsAddress =
    "addr_test1wzfmtdgm30gurqw02jkdrga9jxr9fjp5xhj2ymv46zeh3pq8rdaah";

  const [utxos, settingsUtxos] = await Promise.all([
    provider.fetchAddressUTxOs(walletAddress),
    provider.fetchAddressUTxOs(settingsAddress),
  ]);

  const walletUtxo = utxos.find(
    (u) =>
      u.input.txHash ===
        "e42b1f4c468402395a6b25e2065d47cc03035c31e09ca983814a4ac52dc1c01a" &&
      u.input.outputIndex === 1
  );

  const settingsUtxo = settingsUtxos[0];

  if (!walletUtxo || !settingsUtxo) {
    throw new Error("Expected smart wallet or settings UTxO not found.");
  }

  console.log("Smart wallet UTxO found.");
  console.log("Collateral UTxO selected.");

  const adminKeyHash =
    "86a15ab31bbc088a3dc4cde5c8d078e8e7c7d52cf74457c90863b2a4";

  const settingsPolicyId =
    "93b5b51b8bd1c181cf54acd1a3a5918654c83435e4a26d95d0b37884";

  const seed = {
    txHash:
      "06d6438c8209343337765003593f4d412a2e0a95f5be481072a3e62c8904a5ff",
    outputIndex: 1,
  };

  const walletScript = smartWalletScript({
    seedUtxo: seed,
    settingsPolicy: settingsPolicyId,
    settingsTokenName: "73657474696e6773",
    walletTokenName: "57414c4c4554",
    admin: {
      kind: "key",
      hash: adminKeyHash,
    },
  });

  const blueprint = JSON.parse(
    readFileSync("../on-chain/plutus.json", "utf8")
  );

  const validator = blueprint.validators.find(
    (v: any) => v.title === "daily_limit.daily_limit.spend"
  );

  if (!validator) {
    throw new Error("Daily limit validator not found.");
  }

  const appliedDailyLimitScript = applyParamsToScript(
    validator.compiledCode,
    [
      "e8e005a7ef7465bfa7408800733e711c93c5f2930ce4508097f0eb8c",
      10_000_000,
    ]
  );

  const recipient =
  "addr_test1qqpz0d28xagm2ssc290xsecvasx5vcgcydycnlvdr9j479hld8h450h5hwg6g2vkvteqexl4zp9xzkfnksn4mxwsue2qdc6nxy";
  const payoutAmount = 2_000_000n;

  const walletDatum = {
    spenders: [
      {
        scriptHash:
          "e8e78b3c472661e06ef71a8520b8e3c267724d5d14b1854c530c5ee4",
        data: mConStr0([]),
      },
    ],
    depositors: [],
  };

  try {
    console.log("Building spend transaction...");

    const parts = walletSpendParts({
      script: walletScript,
      walletUtxo,
      settingsUtxo,
      datum: walletDatum,
      payoutAddress: recipient,
      payoutAmount: [
        {
          unit: "lovelace",
          quantity: payoutAmount.toString(),
        },
      ],
      changeAmount: [
        {
          unit: "lovelace",
          quantity: "3000000",
        },
        {
          unit:
            "e8e005a7ef7465bfa7408800733e711c93c5f2930ce4508097f0eb8c57414c4c4554",
          quantity: "1",
        },
      ],
      signers: [adminKeyHash],
      spenderScripts: [
        {
          code: appliedDailyLimitScript,
          version: "V3",
        },
      ],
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

    console.log("Transaction built. Fee:", tx.fee);

    await tx.sign();

    console.log("Transaction signed. Submitting...");

    const submitted = await tx.submit({
      submitter: wallet,
    });

    console.log("Transaction submitted:", submitted.txHash);
  } catch (e: any) {
    console.error("Spend failed:", e.message);
  }
}

main().catch((e) => {
  console.error(e.message);
});