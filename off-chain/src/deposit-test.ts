
import {
  MeshWallet,
  TxBuilder,
  collateral,
} from "@meshsdk/core";

import { loadEnv, createProvider } from "./node.js";

import {
  smartWalletScript,
  walletDepositParts,
  lovelaceSpendingPeriodLimitScript,
  spendingPeriodStateToData,
} from "@contracts-library/meshjs";

import { config } from "dotenv";

config({ path: "../.env" });

async function main() {
  const result = loadEnv();

  if (!result.ok) {
    throw new Error(
      `Missing environment variables: ${result.missing.join(", ")}`
    );
  }

  const env = result.env;
  const provider = createProvider(env.provider);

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

  const paymentAddress = await wallet.getChangeAddress();
  const paymentUtxos = await provider.fetchAddressUTxOs(paymentAddress);

  const walletAddress =
    "addr_test1wzeyk0qpemr5pd4a25feg555paf4fss99lh6hlg0pz209zsdj7tsj";

  const walletNftUnit =
    "b24b3c01cec740b6bd55139452940f5354c2052fefabfd0f0894f28a57414c4c4554";

  const walletUtxos =
    await provider.fetchAddressUTxOs(walletAddress);

  const walletUtxo = walletUtxos.find((u) =>
    u.output.amount.some((a) => a.unit === walletNftUnit)
  );

  if (!walletUtxo) {
    throw new Error("Smart Wallet UTxO not found.");
  }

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
    "0227b5473751b54218515e68670cec0d466118234989fd8d19655f16";

  const settingsPolicyId =
    "93b5b51b8bd1c181cf54acd1a3a5918654c83435e4a26d95d0b37884";

  const seed = {
    txHash:
      "be3e8bb39b1e1426e3770043786fc97d186d820826bc88567c01987feff52c5c",
    outputIndex: 0,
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

  const walletScriptHash =
    "b24b3c01cec740b6bd55139452940f5354c2052fefabfd0f0894f28a";

  const periodLimitScript = lovelaceSpendingPeriodLimitScript({
    wallet: {
      kind: "script",
      hash: walletScriptHash,
    },
    walletTokenName: "57414c4c4554",
    interval: 86_400_000,
    maxSpend: 10_000_000,
  });

  const periodLimitHash = "93bbde1867471a1573aeaadf9ba2caca9c1d79740245b392e388a6e9";

  const actualHash = (await import("@meshsdk/core")).resolveScriptHash(
    periodLimitScript.code,
    "V3"
  );

  if (actualHash !== periodLimitHash) {
    throw new Error("Period-limit script hash mismatch.");
  }

  const walletDatum = {
    spenders: [
      {
        scriptHash: periodLimitHash,
        data: spendingPeriodStateToData({
          period: 1_797_033_600_000,
          accSpend: 8_000_000,
        }),
      },
    ],
    depositors: [],
  };

  const depositParts = walletDepositParts({
    script: walletScript,
    walletUtxo,
    datum: walletDatum,
    deposit: [
      {
        unit: "lovelace",
        quantity: "3000000",
      },
    ],
  });

  const builder = new TxBuilder({
    network: env.network,
    provider,
  });

  const unsignedTx = await builder.build(
  [
    ...depositParts,
    collateral({ utxo: collateralUtxo }),
  ],
  {
    payer: wallet,
    topUpCollateral: false,
  }
);

  await unsignedTx.sign();

const submitted = await unsignedTx.submit({
  submitter: wallet,
});

console.log("Deposit submitted:", submitted.txHash);

  console.log("Deposit submitted:", submitted.txHash);
  console.log("Wait for confirmation before running the withdrawal test.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
