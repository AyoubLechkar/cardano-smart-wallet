# Cardano Smart Wallet

A smart wallet with configurable spending policies (starting with a daily limit), built for the Cardano DevEx Hackathon.

Built using the ContractsLibrary Smart Wallet and Settings contracts.

## What it does

- Multisig-style wallet controlled by policies
- Daily spending limit (on-chain policy compiled)
- Simple frontend to set and simulate the limit

## Deployed Contracts (Preprod)

### Smart Wallet
- **Address:** `addr_test1wr5wqpd8aa6xt0a8gzyqque7wywf830jjvxwg5yqjlcwhrqhkzk7v`
- **Policy ID:** `e8e005a7ef7465bfa7408800733e711c93c5f2930ce4508097f0eb8c`
- **Transaction:** `048705d5eb1d70a39830f8de60240f3a75faea1aac2ab26c3a67b12a930d1083`

### Settings Contract
- **Address:** `addr_test1wzfmtdgm30gurqw02jkdrga9jxr9fjp5xhj2ymv46zeh3pq8rdaah`
- **Policy ID:** `93b5b51b8bd1c181cf54acd1a3a5918654c83435e4a26d95d0b37884`
- **Transaction:** `06d6438c8209343337765003593f4d412a2e0a95f5be481072a3e62c8904a5ff`

### Daily Limit Policy
- **Script Hash:** `b2f96b064cf091d57d09c6f79b0b2ee23f223c860046850d2f7ab140`
- Status: Compiled and ready to be attached as a spender

### Admin Wallet
- **Address:** `addr_test1qzr2zk4nrw7q3z3acnx7tjxs0r5w03749nm5g47fpp3m9fzpxfhu3y2xu4rtl25psyh5xamv4zgqnf96alhx7gzfmucsvv937f`
- **Key Hash:** `86a15ab31bbc088a3dc4cde5c8d078e8e7c7d52cf74457c90863b2a4`

## Frontend

Open `frontend/index.html` in a browser to try the daily limit demo.

## Tech Stack

- On-chain: Aiken
- Off-chain: MeshJS + ContractsLibrary
- Frontend: HTML + JavaScript
- Network: Preprod

## Next Steps

- Attach the daily limit policy to the wallet
- Real on-chain spend enforcement
- Wallet connection in the frontend