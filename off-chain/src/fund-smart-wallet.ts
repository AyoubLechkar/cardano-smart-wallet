
import {
  MeshWallet,
  BlockfrostProvider,
  TxBuilder,
  mConStr0,
  collateral,
} from "@meshsdk/core";

import {
  smartWalletScript,
  walletDepositParts,
} from "@contracts-library/meshjs";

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

  console.log("Payment wallet:", paymentAddress);

  const paymentBalance = paymentUtxos.reduce(
    (total, u) =>
      total +
      BigInt(
        u.output.amount.find((a) => a.unit === "lovelace")?.quantity ?? "0"
      ),
    0n
  );

  console.log(
    "Payment wallet balance:",
    Number(paymentBalance) / 1_000_000,
    "ADA"
  );

  if (paymentBalance < 1_005_000_000n) {
    throw new Error("Payment wallet needs at least 1005 ADA for this deposit.");
  }

  // Find an ADA-only UTxO for collateral.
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

  // Smart wallet configuration.
  const walletAddress =
    "addr_test1wr5wqpd8aa6xt0a8gzyqque7wywf830jjvxwg5yqjlcwhrqhkzk7v";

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

  // Find the current smart wallet UTxO using its NFT.
  const walletUtxos =
    await provider.fetchAddressUTxOs(walletAddress);

  const walletNftUnit =
    "e8e005a7ef7465bfa7408800733e711c93c5f2930ce4508097f0eb8c57414c4c4554";

  const walletUtxo = walletUtxos.find((u) =>
    u.output.amount.some((a) => a.unit === walletNftUnit)
  );

  if (!walletUtxo) {
    throw new Error("Smart wallet UTxO containing the wallet NFT was not found.");
  }

  const currentSmartBalance = BigInt(
    walletUtxo.output.amount.find((a) => a.unit === "lovelace")?.quantity ?? "0"
  );

  console.log(
    "Smart wallet balance before deposit:",
    Number(currentSmartBalance) / 1_000_000,
    "ADA"
  );

  // Preserve the existing wallet permissions and datum.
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

  // Deposit exactly 1000 ADA.
  const depositAmount = 1_000_000_000n;

  console.log("Preparing 1000 ADA deposit...");

  const parts = walletDepositParts({
    script: walletScript,
    walletUtxo,
    datum: walletDatum,
    deposit: [
      {
        unit: "lovelace",
        quantity: depositAmount.toString(),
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

  console.log("Transaction built.");
  console.log("Fee:", tx.fee);

  await tx.sign();

  console.log("Transaction signed. Submitting...");

  const submitted = await tx.submit({
    submitter: wallet,
  });

  console.log("Deposit transaction submitted:", submitted.txHash);
  console.log("Wait for confirmation before running the spending test.");
}

main().catch((e) => {
  console.error("Deposit failed:", e.message);
});
