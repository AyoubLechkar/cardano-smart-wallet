import { useState } from "react";
import Layout from "./Layout";
import SpendLimitCard from "./SpendLimitCard";
import { Link } from "react-router-dom";
import {
  SMART_WALLET_ADDRESS,
  SETTINGS_CONTRACT_ADDRESS,
  DAILY_LIMIT_POLICY_HASH
} from "../lib/wallet";

type Tx = { hash: string; amount: number; type: "send" | "receive"; date: string; status: "confirmed" | "pending" };

const seedTxs: Tx[] = [
  { hash: "048705d5…d1083", amount: -10, type: "send", date: "2026-12-10 14:22", status: "confirmed" },
  { hash: "06d6438c…a5ff", amount: 25, type: "receive", date: "2026-12-10 11:05", status: "confirmed" },
  { hash: "a1b2c3d4…e5f6", amount: -5, type: "send", date: "2026-12-09 18:40", status: "confirmed" }
];

export default function Dashboard() {
  const [connected, setConnected] = useState(false);
  const [balance] = useState<number>(2480.5);

  return (
    <Layout>
      <section className="w-[min(1160px,calc(100%-32px))] mx-auto pt-12 pb-20">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div>
            <div className="eyebrow">
              <span className="eyebrow-line" /> DASHBOARD
            </div>
            <h1 className="font-display font-semibold text-[clamp(32px,4vw,44px)] tracking-[-2px] mt-3">
              Wallet overview
            </h1>
          </div>
          <Link to="/" className="text-sm text-[#94a6c4] hover:text-white">← Back to landing</Link>
        </div>

        {/* CONNECT + BALANCE */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
          <div className="card p-6 md:col-span-2 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-bold tracking-widest text-[#8292af]">SMART WALLET</span>
            </div>
            <div className="text-xs font-mono break-all text-[#aebbd1] mb-6">{SMART_WALLET_ADDRESS}</div>
            <div className="text-sm tracking-widest text-[#8292af]">AVAILABLE BALANCE</div>
            <div className="font-display font-semibold text-4xl mt-2">
              ₳ {balance.toLocaleString()}
            </div>
          </div>

          <div className="card p-6">
            <div className="text-xs font-bold tracking-widest text-[#8292af]">ACTIVE POLICIES</div>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-mint" /> Daily spending limit
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-violet" /> Multisig (preview)
              </li>
            </ul>
            <div className="mt-5 text-xs text-[#8090ab]">
              Policy hash
              <div className="font-mono break-all text-[#aebbd1] mt-1">{DAILY_LIMIT_POLICY_HASH}</div>
            </div>
          </div>
        </div>

        {/* LIMIT CARD + TX HISTORY */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div>
            <h2 className="font-display font-semibold text-xl mb-3">Spending limit</h2>
            <SpendLimitCard />
          </div>

          <div>
            <h2 className="font-display font-semibold text-xl mb-3">Transaction history</h2>
            <div className="card overflow-hidden">
              <table className="w-full text-sm">
                <thead className="text-xs uppercase tracking-wider text-[#8292af] bg-white/[.03]">
                  <tr>
                    <th className="text-left p-4">Hash</th>
                    <th className="text-left p-4">Amount</th>
                    <th className="text-left p-4">Date</th>
                    <th className="text-left p-4">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {seedTxs.map((tx) => (
                    <tr key={tx.hash} className="border-t border-line">
                      <td className="p-4 font-mono text-xs text-[#aebbd1]">{tx.hash}</td>
                      <td className={`p-4 font-semibold ${tx.amount < 0 ? "text-red-300" : "text-mint"}`}>
                        {tx.amount > 0 ? "+" : ""}
                        {tx.amount} ADA
                      </td>
                      <td className="p-4 text-xs text-[#8796b0]">{tx.date}</td>
                      <td className="p-4">
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          tx.status === "confirmed"
                            ? "bg-mint/10 text-mint"
                            : "bg-brand/10 text-brandHi"
                        }`}>
                          {tx.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* WALLET ACTIVITY */}
        <div className="mt-8">
          <h2 className="font-display font-semibold text-xl mb-3">Wallet activity</h2>
          <div className="card p-6 text-sm text-muted space-y-3">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-brandHi" /> Daily limit changed to 10 ADA
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-brandHi" /> Connected to Preprod network
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-brandHi" /> Settings contract linked ·{" "}
              <span className="font-mono text-xs break-all text-[#aebbd1]">{SETTINGS_CONTRACT_ADDRESS}</span>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}