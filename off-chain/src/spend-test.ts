import {
  MeshWallet,
  TxBuilder,
  resolveScriptHash,
  collateral,
  deserializeDatum,
} from "@meshsdk/core";

import { loadEnv, createProvider } from "./node.js";

import {
  smartWalletScript,
  walletSpendParts,
  lovelaceSpendingPeriodLimitScript,
  spendingPeriodStateToData,
} from "@contracts-library/meshjs";

import { config } from "dotenv";

config({ path: "../.env" });

async function main() {
  const result = loadEnv();

  if (!result.ok) {
    throw new Error(
      `Missing environment variables: ${result.missing.join(", ")}`,
    );
  }

  const env = result.env;
  const provider = createProvider(env.provider);

  const builder = new TxBuilder({
    network: env.network,
    provider,
  });

  const wallet = new MeshWallet({
    networkId: env.networkId,
    fetcher: provider,
    submitter: provider,
    key: {
      type: "mnemonic",
      words: env.mnemonic,
    },
  });

  await wallet.init();

  // Select test stage.
  const stage = process.env.TEST_STAGE;

  if (!stage) {
    throw new Error("Set TEST_STAGE before running the test.");
  }

  if (!["first", "exceed", "reset", "allow", "boundary"].includes(stage)) {
    throw new Error(
      "TEST_STAGE must be 'first', 'exceed', 'reset', 'allow', or 'boundary'.",
    );
  }

  console.log("Test stage:", stage);

  console.log("Submission enabled:", process.env.CONFIRM_SUBMISSION === "true");

  // Payment wallet.
  const paymentAddress = await wallet.getChangeAddress();

  console.log("Derived address:", paymentAddress);

  const paymentUtxos = await provider.fetchAddressUTxOs(paymentAddress);

  const protocolParams = await provider.get("epochs/latest/parameters");

  console.log("Payment address:", paymentAddress);
  console.log("Payment UTxOs:", paymentUtxos.length);

  if (paymentUtxos.length < 2) {
    throw new Error(
      "At least two payment UTxOs are required: one for fees and one for collateral.",
    );
  }

  // Select ADA-only collateral.
  const collateralCandidates = paymentUtxos
    .filter(
      (u) =>
        u.output.amount.length === 1 && u.output.amount[0].unit === "lovelace",
    )
    .sort((a, b) =>
      Number(
        BigInt(b.output.amount[0].quantity) -
          BigInt(a.output.amount[0].quantity),
      ),
    );

  if (collateralCandidates.length === 0) {
    throw new Error("No ADA-only UTxO available for collateral.");
  }

  const collateralUtxo = collateralCandidates[0];

  console.log(
    "Selected collateral:",
    collateralUtxo.output.amount[0].quantity,
    "lovelace",
  );

  // Smart wallet and settings addresses.
  const walletAddress =
    "addr_test1wzeyk0qpemr5pd4a25feg555paf4fss99lh6hlg0pz209zsdj7tsj";

  const settingsAddress =
    "addr_test1wzfmtdgm30gurqw02jkdrga9jxr9fjp5xhj2ymv46zeh3pq8rdaah";

  const [utxos, settingsUtxos] = await Promise.all([
    provider.fetchAddressUTxOs(walletAddress),
    provider.fetchAddressUTxOs(settingsAddress),
  ]);

  const walletNftUnit =
    "b24b3c01cec740b6bd55139452940f5354c2052fefabfd0f0894f28a57414c4c4554";

  const settingsNftUnit =
    "93b5b51b8bd1c181cf54acd1a3a5918654c83435e4a26d95d0b3788473657474696e6773";

  const walletUtxo = utxos.find((u) =>
    u.output.amount.some((a) => a.unit === walletNftUnit),
  );

  const settingsUtxo = settingsUtxos.find((u) =>
    u.output.amount.some((a) => a.unit === settingsNftUnit),
  );

  if (!walletUtxo) {
    throw new Error("Expected smart wallet UTxO not found.");
  }

  if (!settingsUtxo) {
    throw new Error("Expected settings UTxO not found.");
  }

  const walletBalance = BigInt(
    walletUtxo.output.amount.find((a) => a.unit === "lovelace")?.quantity ??
      "0",
  );

  console.log(
    "Smart wallet balance:",
    Number(walletBalance) / 1_000_000,
    "ADA",
  );

  // Smart wallet parameters.
  const settingsPolicyId =
    "93b5b51b8bd1c181cf54acd1a3a5918654c83435e4a26d95d0b37884";

  const walletAdminKeyHash =
    "0227b5473751b54218515e68670cec0d466118234989fd8d19655f16";

  const settingsSignerKeyHash =
    "86a15ab31bbc088a3dc4cde5c8d078e8e7c7d52cf74457c90863b2a4";

  const seed = {
    txHash: "be3e8bb39b1e1426e3770043786fc97d186d820826bc88567c01987feff52c5c",
    outputIndex: 0,
  };

  const walletScript = smartWalletScript({
    seedUtxo: seed,
    settingsPolicy: settingsPolicyId,
    settingsTokenName: "73657474696e6773",
    walletTokenName: "57414c4c4554",
    admin: {
      kind: "key",
      hash: walletAdminKeyHash,
    },
  });

  const walletScriptHash =
    "b24b3c01cec740b6bd55139452940f5354c2052fefabfd0f0894f28a";

  const actualWalletScriptHash = resolveScriptHash(walletScript.code, "V3");

  console.log("Recreated wallet script hash:", actualWalletScriptHash);

  if (actualWalletScriptHash !== walletScriptHash) {
    throw new Error("Smart wallet script hash mismatch. Stopping.");
  }

  // Recreate the registered spending-period validator.
  const intervalMs = 86_400_000;

  const periodLimitScript = lovelaceSpendingPeriodLimitScript({
    wallet: {
      kind: "script",
      hash: walletScriptHash,
    },
    walletTokenName: "57414c4c4554",
    interval: intervalMs,
    maxSpend: 10_000_000,
  });

  const periodLimitHash = resolveScriptHash(periodLimitScript.code, "V3");

  const periodLimitHashExpected =
    "93bbde1867471a1573aeaadf9ba2caca9c1d79740245b392e388a6e9";

  console.log("Period limit script hash:", periodLimitHash);

  if (periodLimitHash !== periodLimitHashExpected) {
    throw new Error(
      "Period-limit script hash does not match the expected hash.",
    );
  }

  // Test configuration.
  const recipient =
    "addr_test1qqpz0d28xagm2ssc290xsecvasx5vcgcydycnlvdr9j479hld8h450h5hwg6g2vkvteqexl4zp9xzkfnksn4mxwsue2qdc6nxy";

  const payoutAmount =
    stage === "first"
      ? 8_000_000n
      : stage === "allow" || stage === "reset"
        ? 1_000_000n
        : stage === "boundary"
          ? 2_000_000n
          : 3_000_000n;

  // Decode current spending-period state from the wallet datum.
  const rawDatum = walletUtxo.output.plutusData;

  if (!rawDatum) {
    throw new Error("Smart wallet has no inline datum.");
  }

  const currentDatum = deserializeDatum(rawDatum);

  const spenders = currentDatum.fields?.[0]?.map;

  if (!Array.isArray(spenders)) {
    throw new Error("Invalid wallet datum: spenders map not found.");
  }

  const periodLimitEntry = spenders.find(
    (entry: any) => entry.k?.bytes === periodLimitHash,
  );

  if (!periodLimitEntry) {
    throw new Error("Period-limit state not found in wallet datum.");
  }

  const currentPeriod = Number(periodLimitEntry.v.fields[0].int);
  const currentSpend = Number(periodLimitEntry.v.fields[1].int);

  console.log(
    "Current spending period:",
    currentPeriod === 0 ? "Not started" : new Date(currentPeriod).toISOString(),
  );

  console.log("Current accumulated spending:", currentSpend / 1_000_000, "ADA");

  // Keep at least 1.5 ADA in the wallet continuation.
  const minimumWalletBalance = 1_500_000n;

  if (walletBalance < payoutAmount + minimumWalletBalance) {
    throw new Error(
      `Insufficient smart wallet balance. ` +
        `Required: ${Number(payoutAmount + minimumWalletBalance) / 1_000_000} ADA ` +
        `(payout plus minimum continuation balance).`,
    );
  }

  // Validity interval: keep the entire transaction inside one UTC day.
  const now = Date.now();

  const periodEnd = (Math.floor(now / intervalMs) + 1) * intervalMs;

  const validityFrom = now;

  const validityUntil = Math.min(now + 5 * 60 * 1000, periodEnd - 1);

  if (validityUntil <= validityFrom) {
    throw new Error("Could not create a valid spending interval.");
  }

  if (currentPeriod > periodEnd) {
    throw new Error(
      "Stored spending period is ahead of the transaction period.",
    );
  }

  // Validate the requested test stage.
  if ((stage === "first" || stage === "reset") && currentPeriod === periodEnd) {
    throw new Error(`${stage} test requires a new spending period.`);
  }

  if (
    (stage === "allow" || stage === "boundary" || stage === "exceed") &&
    currentPeriod !== periodEnd
  ) {
    throw new Error(
      `${stage} test requires the current spending period to be active.`,
    );
  }

  // Calculate the next accumulated spending.
  const expectedSpend =
    currentPeriod === periodEnd
      ? currentSpend + Number(payoutAmount)
      : Number(payoutAmount);

  const maxSpend = 10_000_000;

  if (stage === "allow" && expectedSpend >= maxSpend) {
    throw new Error("Allow test must remain below the spending limit.");
  }

  if (stage === "boundary" && expectedSpend !== maxSpend) {
    throw new Error("Boundary test must reach exactly 10 ADA.");
  }

  if (stage === "exceed" && expectedSpend <= maxSpend) {
    throw new Error("Exceed test must go above 10 ADA.");
  }

  if ((stage === "first" || stage === "reset") && expectedSpend > maxSpend) {
    throw new Error("Initial withdrawal exceeds the spending limit.");
  }

  console.log(`Attempting withdrawal: ${Number(payoutAmount) / 1_000_000} ADA`);

  console.log(
    `Expected accumulated spending: ${expectedSpend / 1_000_000} ADA`,
  );

  console.log("Maximum allowed: 10 ADA.");

  // Updated wallet datum.
  const walletDatum = {
    spenders: [
      {
        scriptHash: periodLimitHash,
        data: spendingPeriodStateToData({
          period: periodEnd,
          accSpend: expectedSpend,
        }),
      },
    ],
    depositors: [],
  };

  try {
    const parts = walletSpendParts({
      script: walletScript,
      walletUtxo,
      settingsUtxo,
      validFrom: validityFrom,
      validUntil: validityUntil,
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
          quantity: (walletBalance - payoutAmount).toString(),
        },
        {
          unit: walletNftUnit,
          quantity: "1",
        },
      ],
      signers: [settingsSignerKeyHash],
      spenderScripts: [
        {
          code: periodLimitScript.code,
          version: "V3",
        },
      ],
    });

    const tx = await builder.build(
      [...parts, collateral({ utxo: collateralUtxo })],
      {
        payer: wallet,
        topUpCollateral: false,
      },
    );

    console.log("Transaction built successfully.");
    console.log("Fee:", tx.fee);

    const requiredCollateral =
      (BigInt(tx.fee) * BigInt(protocolParams.collateral_percent) + 99n) / 100n;

    console.log(
      "Required collateral:",
      requiredCollateral.toString(),
      "lovelace",
    );

    if (BigInt(collateralUtxo.output.amount[0].quantity) < requiredCollateral) {
      throw new Error("Selected collateral UTxO is insufficient.");
    }

    if (stage === "first") {
      if (process.env.CONFIRM_SUBMISSION !== "true") {
        throw new Error(
          "Submission blocked. Set CONFIRM_SUBMISSION=true to submit this transaction.",
        );
      }

      await tx.sign();

      const submitted = await tx.submit({
        submitter: wallet,
      });

      if (!submitted.txHash) {
        throw new Error("Transaction submission returned no transaction hash.");
      }

      console.log("Transaction submitted:", submitted.txHash);
    } else if (stage === "allow" || stage === "boundary" || stage === "reset") {
      console.log("SUCCESS: Transaction accepted by validator.");
      console.log("Transaction was NOT submitted.");
    } else {
      throw new Error(
        "TEST FAILED: Transaction was accepted despite exceeding the spending limit.",
      );
    }
  } catch (error) {
    const failures = (error as any)?.cause?.failures;

    const expectedExceedFailure =
      stage === "exceed" &&
      Array.isArray(failures) &&
      failures.some(
        (failure: any) =>
          failure.tag === "REWARD" &&
          failure.message?.includes(periodLimitHash),
      );

    if (expectedExceedFailure) {
      console.log("SUCCESS: Spending-limit validator rejected the withdrawal.");
      console.log("Transaction was NOT submitted.");
      return;
    }

    console.error("Transaction failed unexpectedly:");
    console.dir(error, { depth: 10 });
    throw error;
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
