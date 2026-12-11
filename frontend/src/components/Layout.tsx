import { useState, ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

const BrandMark = () => (
  <span className="inline-flex flex-wrap w-7 h-7 items-center justify-center gap-0.5 rotate-[30deg]">
    {[0, 1, 2, 3, 4, 5, 6].map((i) => (
      <span
        key={i}
        className={`w-1.5 h-1.5 rounded-full shadow-[0_0_10px_rgba(107,156,255,.3)]
          ${i === 3 ? "bg-mint" : "bg-brandHi"}
          ${i === 1 || i === 5 ? "opacity-70" : ""}`}
      />
    ))}
  </span>
);

export function Brand({ to = "/" }: { to?: string }) {
  return (
    <Link to={to} className="inline-flex items-center gap-3 font-display font-bold text-lg tracking-tight">
      <BrandMark />
      <span>
        smart<span className="text-brandHi font-medium">wallet</span>
      </span>
    </Link>
  );
}

export default function Layout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [connected, setConnected] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  // Section links: navigate to landing (if needed), then scroll — no #hash in URL
  const goToSection = (hash: string) => {
    setOpen(false);
    const scroll = () => {
      const el = document.querySelector(hash);
      el?.scrollIntoView({ behavior: "smooth" });
    };

    if (pathname !== "/") {
      navigate("/");
      requestAnimationFrame(() => requestAnimationFrame(scroll));
    } else {
      scroll();
    }
  };

  const navLinks = [
    { hash: "#features", label: "Features" },
    { hash: "#demo", label: "Demo" },
    { hash: "#contact", label: "Contact" }
  ];

  const handleConnectClick = () => {
    if (!connected) setConnected(true);
    else navigate("/dashboard");
  };

  return (
    <div className="relative">
      <div className="pointer-events-none fixed -z-10 w-[460px] h-[460px] rounded-full bg-[#315ee8] opacity-[.13] blur-[120px] top-[100px] -left-[250px]" />
      <div className="pointer-events-none fixed -z-10 w-[460px] h-[460px] rounded-full bg-[#6548db] opacity-[.13] blur-[120px] top-[600px] -right-[300px]" />

      <header className="w-[min(1280px,calc(100%-32px))] mx-auto h-[72px] md:h-[84px] grid grid-cols-[1fr_auto_auto] md:grid-cols-[1fr_auto_1fr] items-center gap-4 border-b border-line relative z-10">
        <Brand />

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((n) => (
            <button
              key={n.hash}
              onClick={() => goToSection(n.hash)}
              className="text-sm font-semibold text-[#aab6cc] hover:text-white transition-colors"
            >
              {n.label}
            </button>
          ))}
        </nav>

        {/* Connect / Open App button */}
        <button
          onClick={handleConnectClick}
          className="justify-self-end btn btn-primary !min-h-[40px] !px-3 !text-xs md:!min-h-[44px] md:!px-5 md:!text-sm"
        >
          <span className={`w-2 h-2 rounded-full ${connected ? "bg-mint shadow-[0_0_12px_#6de3ca]" : "bg-white/60"}`} />
          {connected ? "Open App" : "Connect Wallet"}
        </button>

        {/* Mobile hamburger */}
        <button
          type="button"
          aria-label="Toggle navigation"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="md:hidden w-9 h-9 flex flex-col justify-center gap-1 border border-line rounded-lg p-2"
        >
          <span className="h-px w-full bg-[#dce7fa]" />
          <span className="h-px w-full bg-[#dce7fa]" />
          <span className="h-px w-full bg-[#dce7fa]" />
        </button>
      </header>

      {/* Mobile nav */}
      {open && (
        <div className="md:hidden mx-4 mt-2 p-3 flex flex-col bg-panel border border-line rounded-xl shadow-xl">
          {navLinks.map((n) => (
            <button
              key={n.hash}
              onClick={() => goToSection(n.hash)}
              className="py-2.5 px-3 text-sm font-semibold text-center text-[#c6d0e2] rounded-lg hover:text-white hover:bg-white/5 transition-colors"
            >
              {n.label}
            </button>
          ))}
        </div>
      )}

      <main>{children}</main>

      <footer className="border-t border-line bg-[#070b16] mt-20">
        <div className="w-[min(1160px,calc(100%-32px))] mx-auto grid grid-cols-1 md:grid-cols-[1.3fr_.7fr_1fr] gap-10 py-12">
          <div>
            <Brand />
            <p className="max-w-xs text-sm text-[#7e8da7] leading-relaxed mt-4">
              More thoughtful control for your assets on Cardano.
            </p>
            <span className="inline-flex items-center gap-2 mt-5 text-xs text-[#8b9ab3]">
              <span className="w-1.5 h-1.5 rounded-full bg-mint shadow-[0_0_12px_#6de3ca]" />
              Powered by Cardano · Preprod
            </span>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-[#e3eaf7] mb-4">Explore</h4>
            {navLinks.map((n) => (
              <button
                key={n.hash}
                onClick={() => goToSection(n.hash)}
                className="block text-sm text-[#8493ad] hover:text-white my-2"
              >
                {n.label}
              </button>
            ))}
          </div>
          <div>
            <h4 className="text-sm font-semibold text-[#e3eaf7] mb-4">Stay connected</h4>
            <div className="flex gap-2">
              <a
                href="https://github.com/AyoubLechkar/cardano-smart-wallet"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="w-9 h-9 grid place-items-center rounded-lg border border-line text-[#b8c7df] hover:bg-brand/10 hover:border-brand/40 transition-colors"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56v-2.17c-3.2.7-3.87-1.36-3.87-1.36-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.71.08-.71 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.02 11.02 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.12 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z"/></svg>
              </a>
              <a
                href="https://www.linkedin.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="w-9 h-9 grid place-items-center rounded-lg border border-line text-[#b8c7df] hover:bg-brand/10 hover:border-brand/40 transition-colors"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor"><path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.95v5.66H9.36V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z"/></svg>
              </a>
              <a
                href="https://discord.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Discord"
                className="w-9 h-9 grid place-items-center rounded-lg border border-line text-[#b8c7df] hover:bg-brand/10 hover:border-brand/40 transition-colors"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor"><path d="M20.32 4.37a19.79 19.79 0 0 0-4.89-1.52.07.07 0 0 0-.08.04c-.21.38-.45.87-.61 1.25a18.27 18.27 0 0 0-5.48 0 12.6 12.6 0 0 0-.62-1.25.08.08 0 0 0-.08-.04c-1.71.3-3.36.81-4.89 1.52a.07.07 0 0 0-.03.03C.53 9.05-.32 13.58.1 18.05a.08.08 0 0 0 .03.06 19.9 19.9 0 0 0 5.99 3.03.08.08 0 0 0 .09-.03c.46-.63.87-1.29 1.22-1.99a.08.08 0 0 0-.04-.11 13.1 13.1 0 0 1-1.87-.89.08.08 0 0 1-.01-.13c.13-.09.25-.19.37-.29a.07.07 0 0 1 .08-.01 14.2 14.2 0 0 0 12.05 0 .07.07 0 0 1 .08.01c.12.1.25.2.37.29a.08.08 0 0 1-.01.13c-.6.35-1.22.64-1.87.89a.08.08 0 0 0-.04.11c.36.7.77 1.36 1.22 1.99a.08.08 0 0 0 .09.03 19.84 19.84 0 0 0 6-3.03.08.08 0 0 0 .03-.06c.5-5.18-.84-9.68-3.55-13.65a.06.06 0 0 0-.03-.03zM8.02 15.33c-1.18 0-2.16-1.08-2.16-2.42 0-1.33.96-2.42 2.16-2.42 1.21 0 2.18 1.09 2.16 2.42 0 1.34-.96 2.42-2.16 2.42zm7.97 0c-1.18 0-2.16-1.08-2.16-2.42 0-1.33.96-2.42 2.16-2.42 1.21 0 2.18 1.09 2.16 2.42 0 1.34-.95 2.42-2.16 2.42z"/></svg>
              </a>
            </div>
          </div>
        </div>
        <div className="w-[min(1160px,calc(100%-32px))] mx-auto h-14 border-t border-line flex items-center text-xs text-[#62718b]">
          <span>© 2026 Cardano Smart Wallet. All rights reserved.</span>
        </div>
      </footer>
    </div>
  );
}