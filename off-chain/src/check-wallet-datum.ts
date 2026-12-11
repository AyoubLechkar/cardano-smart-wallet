
import { BlockfrostProvider } from "@meshsdk/core";

async function main() {
  const provider = new BlockfrostProvider(
    "https://blockfrost1yunfrs8305qg7davr4e.cardano-preprod.blockfrost-m1.dmtr.host/api/v0"
  );

  const address =
    "addr_test1wr5wqpd8aa6xt0a8gzyqque7wywf830jjvxwg5yqjlcwhrqhkzk7v";

  const utxos = await provider.fetchAddressUTxOs(address);

  const walletNftUnit =
    "e8e005a7ef7465bfa7408800733e711c93c5f2930ce4508097f0eb8c57414c4c4554";

  const walletUtxo = utxos.find((u) =>
    u.output.amount.some((a) => a.unit === walletNftUnit)
  );

  if (!walletUtxo) {
    throw new Error("Smart wallet UTxO not found.");
  }

  console.log("Wallet UTxO:");
  console.log(walletUtxo.input);

  console.log("Inline datum:");
  console.dir(walletUtxo.output.plutusData, { depth: null });
}

main().catch(console.error);
