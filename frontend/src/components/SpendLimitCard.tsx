import { useState, type ReactNode } from "react";
import { SMART_WALLET_ADDRESS } from "../lib/wallet";

type Result = { kind: "idle" | "success" | "error"; node: ReactNode };


/** Direct port of the original app.js logic. Nothing changed except DOM → state. */
export default function SpendLimitCard() {
  const [currentLimit, setCurrentLimit] = useState<number>(10);
  const [limitInput, setLimitInput] = useState<string>("10");
  const [amount, setAmount] = useState<string>("5");
  const [result, setResult] = useState<Result>({
    kind: "idle",
    node: (
      <>
        <b className="block text-sm">Ready to simulate</b>
        <p className="text-xs text-[#91a0b9] mt-1">
          Enter an amount and check it against your daily limit.
        </p>
      </>
    )
  });

  const walletBlock = (
    <>
      <br />
      Wallet:
      <br />
      <small className="text-xs break-all text-[#9ba9c3]">{SMART_WALLET_ADDRESS}</small>
    </>
  );

  // ---- original setLimit() ----
  function setLimit() {
    const value = Number(limitInput);
    setCurrentLimit(value);
    setResult({
      kind: "idle",
      node: (
        <>
          <b className="block text-sm">Limit updated</b>
          <br />
          Daily limit: <b>{value} ADA</b>
          <br />
          {walletBlock}
        </>
      )
    });
  }

  // ---- original showLimit() ----
  function showLimit() {
    setResult({
      kind: "idle",
      node: (
        <>
          <b className="block text-sm">Current limit</b>
          <br />
          Daily limit: <b>{currentLimit} ADA</b>
          <br />
          {walletBlock}
        </>
      )
    });
  }

  // ---- original send() ----
  function send() {
    const value = Number(amount);
    if (value > currentLimit) {
      setResult({
        kind: "error",
        node: (
          <>
            <b className="block text-sm text-red-300">Rejected</b>
            <br />
            You tried to send <b>{value} ADA</b>
            <br />
            Daily limit is <b>{currentLimit} ADA</b>
          </>
        )
      });
    } else {
      setResult({
        kind: "success",
        node: (
          <>
            <b className="block text-sm text-mint">Sent successfully</b>
            <br />
            Amount: <b>{value} ADA</b>
            <br />
            Remaining today: <b>{currentLimit - value} ADA</b>
          </>
        )
      });
      setCurrentLimit((prev) => prev - value);
    }
  }

  // ---- original resetLimit() ----
  function resetLimit() {
    const value = Number(limitInput);
    setCurrentLimit(value);
    setResult({
      kind: "idle",
      node: (
        <>
          <b className="block text-sm">Limit reset</b>
          <br />
          Daily limit is now <b>{value} ADA</b>
        </>
      )
    });
  }

  const resultTone =
    result.kind === "success"
      ? "border-mint/25 bg-mint/[.06]"
      : result.kind === "error"
      ? "border-red-400/25 bg-red-400/[.06]"
      : "border-brand/20 bg-brand/[.06]";

  const iconTone =
    result.kind === "success"
      ? "text-mint bg-mint/15"
      : result.kind === "error"
      ? "text-red-300 bg-red-400/15"
      : "text-brandHi bg-brand/15";

  return (
    <div className="border border-line rounded-2xl bg-[#09101f]/80 shadow-[0_25px_70px_rgba(0,0,0,.25)] p-5 md:p-7">
      <div className="flex items-center justify-between pb-5 border-b border-line">
        <div>
          <span className="text-[11px] font-bold tracking-[1.6px] text-[#8292af]">
            WALLET PLAYGROUND
          </span>
          <h3 className="font-display font-semibold text-lg mt-1">Policy simulator</h3>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-mint/10 text-xs text-[#a8b8d3]">
          <i className="w-1.5 h-1.5 rounded-full bg-mint" />
          Preprod concept
        </span>
      </div>

      <div className="flex items-center justify-between mt-5">
        <span className="text-xs font-bold tracking-wider text-[#7e8eaa]">
          SMART WALLET ADDRESS
        </span>
        <button
          type="button"
          onClick={() => navigator.clipboard?.writeText(SMART_WALLET_ADDRESS)}
          className="text-xs text-brandHi hover:text-white"
        >
          Copy address
        </button>
      </div>
      <div className="mt-2 px-3 py-2.5 rounded-lg border border-line bg-white/[.035] text-xs font-mono break-all text-[#aebbd1]">
        {SMART_WALLET_ADDRESS}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">
        <div className="flex flex-col gap-2">
          <label htmlFor="limit" className="field-label">
            Daily spending limit <span className="text-[#7d8da8] font-normal">ADA</span>
          </label>
          <div className="input-shell">
            <input
              id="limit"
              type="number"
              min="0.1"
              step="0.1"
              value={limitInput}
              onChange={(e) => setLimitInput(e.target.value)}
            />
            <span className="text-xs text-[#8090ab]">ADA</span>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="amount" className="field-label">
            Transaction amount <span className="text-[#7d8da8] font-normal">ADA</span>
          </label>
          <div className="input-shell">
            <input
              id="amount"
              type="number"
              min="0.1"
              step="0.1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
            <span className="text-xs text-[#8090ab]">ADA</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:flex gap-2 mt-5">
        <button onClick={send} className="btn btn-primary !min-h-[44px] !text-sm flex-1">
          Send ADA <span aria-hidden>→</span>
        </button>
        <button onClick={setLimit} className="btn btn-quiet !min-h-[44px] !text-sm">
          Set Limit
        </button>
        <button onClick={showLimit} className="btn btn-quiet !min-h-[44px] !text-sm">
          Show Limit
        </button>
        <button onClick={resetLimit} className="btn btn-quiet !min-h-[44px] !text-sm">
          Reset
        </button>
      </div>

      <div className={`flex items-start gap-3 mt-5 p-3.5 rounded-lg border ${resultTone}`} aria-live="polite">
        <span className={`w-6 h-6 grid place-items-center rounded-full shrink-0 text-sm ${iconTone}`}>
          {result.kind === "error" ? "!" : "✓"}
        </span>
        <div className="text-sm">{result.node}</div>
      </div>
    </div>
  );
}