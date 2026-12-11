import Layout from "./Layout";
import SpendLimitCard from "./SpendLimitCard";
import { Link } from "react-router-dom";
import { SMART_WALLET_ADDRESS } from "../lib/wallet";

const features = [
  {
    icon: "M12 3v18M5 8h14M7 16h10",
    num: "01 / SPENDING",
    title: "Daily spending limits",
    body: "Set a maximum amount that can leave your wallet within a day and help prevent unexpected large spends."
  },
  {
    icon: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM20 8v6M17 11h6",
    num: "02 / APPROVALS",
    title: "Multisig control",
    body: "Build shared control into your wallet by requiring multiple authorized signers to approve a transaction."
  },
  {
    icon: "M12 3 3.5 7.5 12 12l8.5-4.5L12 3ZM3.5 12 12 16.5l8.5-4.5M3.5 16.5 12 21l8.5-4.5",
    num: "03 / FLEXIBILITY",
    title: "Pluggable policies",
    body: "Extend wallet behavior with modular spending policies designed to support different needs and workflows."
  }
];

export default function Landing() {
  return (
    <Layout>
      {/* HERO */}
      <section className="w-[min(1160px,calc(100%-32px))] mx-auto grid grid-cols-1 lg:grid-cols-2 items-center gap-10 pt-14 md:pt-20 pb-14">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-line" /> SMARTER SELF-CUSTODY ON CARDANO
          </div>
          <h1 className="mt-5 font-display font-semibold text-[clamp(44px,7vw,72px)] leading-[1.06] tracking-[-3.8px]">
            Your wallet.
            <br />
            <span className="text-brandHi">Your rules.</span>
          </h1>
          <p className="max-w-lg mt-6 text-base text-muted leading-[1.85]">
            Take control of how your ADA moves. Set spending limits, add approval rules, and make
            every transaction follow the policies you choose.
          </p>
          <div className="flex flex-wrap items-center gap-5 mt-8">
            <a href="#demo" className="btn btn-primary">
              Explore the demo <span aria-hidden>↗</span>
            </a>
            <a href="#features" className="text-sm font-bold text-[#c3cde0] hover:text-white">
              Discover features <span className="text-brandHi ml-1">↓</span>
            </a>
          </div>
          <div className="flex items-center gap-2.5 mt-10 text-xs text-[#7888a5]">
            <span className="w-1.5 h-1.5 rounded-full bg-mint shadow-[0_0_0_5px_rgba(109,227,202,.08)]" />
            Built on Cardano. Enforced on-chain.
          </div>
        </div>

        {/* Hero wallet visual */}
        <div className="relative grid place-items-center min-h-[340px] md:min-h-[420px]">
          <div className="absolute w-[340px] h-[300px] rounded-full bg-[radial-gradient(ellipse,rgba(73,112,225,.28),transparent_70%)] blur-2xl -z-10" />
          <div className="absolute w-[410px] h-[250px] border border-brandHi/15 rounded-full -rotate-[25deg]" />
          <div className="absolute w-[480px] h-[310px] border border-mint/10 rounded-full rotate-[35deg]" />

          <div className="w-[min(360px,90%)] min-h-[235px] p-6 rounded-[21px] border border-[#c0d5ff]/35 bg-gradient-to-br from-[#36528e]/95 via-[#14203f]/98 to-[#0f1932]/98 shadow-[0_35px_90px_rgba(0,0,0,.45)] -rotate-[8deg] relative overflow-hidden">
            <div className="flex justify-between items-center">
              <span className="text-[11px] font-bold tracking-[1.7px] text-[#d7e4ff]">
                <span className="text-mint text-lg align-middle mr-1">✳</span>SMART WALLET
              </span>
              <span className="w-9 h-7 rounded-md border border-white/40 bg-gradient-to-br from-white/20 to-white/5" />
            </div>
            <div className="mt-8 text-[11px] tracking-[1.5px] text-[#aabfe8]">AVAILABLE BALANCE</div>
            <div className="font-display font-semibold text-4xl tracking-tight mt-1">
              ₳ 2,480<span className="text-[#a7b8d9] text-xl">.50</span>
            </div>
            <div className="h-px bg-white/15 my-5" />
            <div className="flex justify-between items-center text-[11px] tracking-[2px] text-[#a9badb]">
              <span>•••• •••• •••• 2048</span>
              <span className="flex">
                <i className="w-4 h-4 rounded-full bg-[#e5a35b]/90" />
                <i className="w-4 h-4 rounded-full bg-[#d76c79]/90 -ml-2" />
              </span>
            </div>
          </div>

          <div className="absolute top-6 right-0 flex items-center gap-3 px-4 py-3 rounded-xl border border-[#b1c8ff]/20 bg-panel/90 backdrop-blur">
            <span className="w-8 h-8 grid place-items-center rounded-lg bg-mint/10 text-mint text-lg">⌁</span>
            <span>
              <b className="block text-xs">Policy protected</b>
              <small className="text-[11px] text-[#8f9fba]">Rules active</small>
            </span>
          </div>
          <div className="absolute bottom-8 -left-1 flex items-center gap-3 px-4 py-3 rounded-xl border border-[#b1c8ff]/20 bg-panel/90 backdrop-blur">
            <span className="w-8 h-8 grid place-items-center rounded-lg bg-mint/10 text-mint text-sm font-bold">✓</span>
            <span>
              <b className="block text-xs">Daily limit</b>
              <small className="text-[11px] text-[#8f9fba]">10 ADA / day</small>
            </span>
          </div>
        </div>
      </section>

      {/* TRUST STRIP */}
      <section className="w-[min(1160px,calc(100%-32px))] mx-auto border-y border-line py-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-4 text-[#aebbd2]">
        <span className="w-full md:w-auto text-sm font-bold tracking-widest text-[#657590]">
          BUILT FOR MORE CONTROL
        </span>
        {[
          ["✳", "Cardano native"],
          ["⌁", "Policy-driven"],
          ["◈", "On-chain rules"]
        ].map(([i, t]) => (
          <div key={t} className="text-base font-semibold">
            <i className="text-mint not-italic mr-2 text-lg">{i}</i>
            {t}
          </div>
        ))}
      </section>

      {/* FEATURES */}
      <section id="features" className="w-[min(1160px,calc(100%-32px))] mx-auto pt-20 md:pt-28 pb-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="eyebrow">
              <span className="eyebrow-line" /> BUILT AROUND YOUR NEEDS
            </div>
            <h2 className="font-display font-semibold text-[clamp(36px,4.5vw,54px)] tracking-[-2.5px] mt-4 leading-tight">
              More control.
              <br />
              <span className="text-brandHi">Less guesswork.</span>
            </h2>
          </div>
          <p className="max-w-md text-sm text-muted leading-relaxed">
            Smart wallet features give you more ways to manage funds with rules that are transparent
            and enforced by the blockchain.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {features.map((f, i) => (
            <article key={f.num} className="card p-6 md:p-7 min-h-[280px] hover:-translate-y-1.5 hover:border-brand/40 transition-all">
              <div
                className={`w-12 h-12 grid place-items-center rounded-xl mb-5 ${
                  i === 1 ? "bg-violet/15 text-violet" : i === 2 ? "bg-mint/10 text-mint" : "bg-brand/15 text-brandHi"
                }`}
              >
                <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d={f.icon} />
                </svg>
              </div>
              <div className="text-xs font-bold tracking-widest text-[#6f809e]">{f.num}</div>
              <h3 className="font-display font-semibold text-xl mt-2">{f.title}</h3>
              <p className="text-sm text-muted leading-relaxed mt-3">{f.body}</p>
            </article>
          ))}
        </div>
      </section>

      {/* DEMO */}
      <section id="demo" className="border-y border-line bg-gradient-to-br from-[#0d162b] via-[#101b34] to-[#0c1428] py-16 md:py-24">
        <div className="w-[min(1160px,calc(100%-32px))] mx-auto grid grid-cols-1 lg:grid-cols-[.8fr_1.2fr] items-center gap-10 lg:gap-20">
          <div>
            <div className="eyebrow">
              <span className="eyebrow-line" /> INTERACTIVE PREVIEW
            </div>
            <h2 className="font-display font-semibold text-[clamp(36px,4.5vw,54px)] tracking-[-2.5px] mt-4 leading-tight">
              See your rules
              <br />
              <span className="text-brandHi">in action.</span>
            </h2>
            <p className="max-w-sm text-sm text-muted leading-relaxed mt-5">
              Experiment with a daily spending limit and see how a wallet policy can evaluate a
              transaction before it is allowed.
            </p>
            <div className="flex gap-2.5 mt-6 max-w-sm text-xs leading-relaxed text-[#8393af]">
              <span className="w-5 h-5 grid place-items-center rounded-full border border-brand/50 text-brandHi shrink-0">i</span>
              This is a frontend simulation. It does not submit blockchain transactions or change an
              on-chain policy.
            </div>
          </div>
          <SpendLimitCard />
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="w-[min(1160px,calc(100%-32px))] mx-auto grid grid-cols-1 lg:grid-cols-[.8fr_1.2fr] gap-10 lg:gap-24 pt-20 pb-24">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-line" /> LET'S TALK
          </div>
          <h2 className="font-display font-semibold text-[clamp(36px,4.5vw,54px)] tracking-[-2.5px] mt-4 leading-tight">
            Have a question
            <br />
            <span className="text-brandHi">or an idea?</span>
          </h2>
          <p className="max-w-sm text-sm text-muted leading-relaxed mt-5">
            Tell us what you're working on or how you'd like to use programmable wallet policies.
          </p>
          <div className="flex items-center gap-3 mt-8">
            <span className="w-9 h-9 grid place-items-center rounded-xl bg-brand/15 text-brandHi">✉</span>
            <div>
              <b className="block text-sm">Get in touch</b>
              <small className="text-xs text-[#8796b0]">Send us a message using the form.</small>
            </div>
          </div>
        </div>

        <form
          action="mailto:YOUR_EMAIL@example.com"
          method="post"
          encType="text/plain"
          className="card p-6 md:p-7"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { id: "name", label: "Your name", type: "text", ph: "Your name" },
              { id: "email", label: "Email address", type: "email", ph: "you@example.com" }
            ].map((f) => (
              <div key={f.id} className="flex flex-col gap-2">
                <label htmlFor={f.id} className="text-sm font-semibold text-[#bdc9dc]">{f.label}</label>
                <input
                  id={f.id}
                  name={f.id}
                  type={f.type}
                  placeholder={f.ph}
                  required
                  className="w-full rounded-lg border border-line bg-[#050b17]/50 text-white px-3 py-2.5 text-sm outline-none focus:border-brand/60"
                />
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-2 mt-4">
            <label htmlFor="subject" className="text-sm font-semibold text-[#bdc9dc]">Subject</label>
            <input id="subject" name="subject" required placeholder="How can we help?"
              className="w-full rounded-lg border border-line bg-[#050b17]/50 text-white px-3 py-2.5 text-sm outline-none focus:border-brand/60" />
          </div>
          <div className="flex flex-col gap-2 mt-4">
            <label htmlFor="message" className="text-sm font-semibold text-[#bdc9dc]">Message</label>
            <textarea id="message" name="message" rows={5} required placeholder="Write your message..."
              className="w-full rounded-lg border border-line bg-[#050b17]/50 text-white px-3 py-2.5 text-sm outline-none focus:border-brand/60 resize-none" />
          </div>
          <button type="submit" className="btn btn-primary w-full mt-5">
            Prepare message <span aria-hidden>↗</span>
          </button>
          <p className="text-xs text-[#71819d] mt-3">Your email app will open with your message prepared.</p>
        </form>
      </section>
    </Layout>
  );
}