
import { getSmartWalletScripts } from "./src/contract.js";

const settings =
  "93b5b51b8bd1c181cf54acd1a3a5918654c83435e4a26d95d0b37884";

const admin =
  "0227b5473751b54218515e68670cec0d466118234989fd8d19655f16";

const seeds = [
  {
    txHash:
      "00fef797eaa9d80165e0c95bf2f88f742e061ac797c782951f54a479d445845b",
    outputIndex: 0,
  },
  {
    txHash:
      "be3e8bb39b1e1426e3770043786fc97d186d820826bc88567c01987feff52c5c",
    outputIndex: 0,
  },
];

for (const seed of seeds) {
  const result = getSmartWalletScripts(seed, settings, admin);
  console.log(`${seed.txHash}#${seed.outputIndex}`);
  console.log("Address:", result.address);
}
