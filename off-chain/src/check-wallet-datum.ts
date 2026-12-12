
import { BlockfrostProvider, deserializeDatum } from "@meshsdk/core";

async function main() {
  const provider = new BlockfrostProvider(
    "https://blockfrost1yunfrs8305qg7davr4e.cardano-preprod.blockfrost-m1.dmtr.host/api/v0"
  );

  const address =
    "addr_test1wzeyk0qpemr5pd4a25feg555paf4fss99lh6hlg0pz209zsdj7tsj";

  const utxos = await provider.fetchAddressUTxOs(address);

  const walletNftUnit =
    "b24b3c01cec740b6bd55139452940f5354c2052fefabfd0f0894f28a57414c4c4554";

  const walletUtxo = utxos.find((u) =>
    u.output.amount.some((a) => a.unit === walletNftUnit)
  );

  if (!walletUtxo) {
    throw new Error("Smart wallet UTxO not found.");
  }

  const rawDatum = walletUtxo.output.plutusData;

  if (!rawDatum) {
    throw new Error("Wallet has no inline datum.");
  }

  console.log("Wallet UTxO:");
  console.log(walletUtxo.input);

  console.log("Decoded wallet datum:");
  console.dir(deserializeDatum(rawDatum), { depth: null });
}

main().catch(console.error);
