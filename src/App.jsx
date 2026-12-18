import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  FileSearch,
  Scale,
  Landmark,
  CheckCircle2,
  Lock,
  Sparkles,
  ArrowRight,
  KeyRound,
  Cpu,
  AlertTriangle,
  Copy,
  Check,
  Building2,
  Layers,
  UserCheck,
  Mail,
  ExternalLink
} from 'lucide-react';

// I TUOI 3 LINK DI PAGAMENTO STRIPE REALI
const STRIPE_LINKS = {
  base: 'https://buy.stripe.com/6oU4gz6Vebkf3pM9FVgfu03',     // $79/mo — Base 3-in-1 Suite
  advanced: 'https://buy.stripe.com/6oUeVd1AU4VR8K605lgfu02', // $120/mo — Advanced 3-in-1 Suite
  buffett: 'https://buy.stripe.com/9B6dR93J28834tQcS7gfu01'   // $300/mo — Buffett IC 3-in-1 Suite
};

const TOOLS = [
  {
    id: 'clausevault',
    name: 'ClauseVault AI',
    badge: 'SEC Filings & Antitrust',
    tagline: 'Hidden Liabilities, Reverse Breakup Fees & Material Adverse Effect Traps',
    icon: FileSearch,
    placeholder: 'Paste SEC 10-K risk factors, merger agreement covenants, or antitrust breakup clauses here...',
    sampleText: `SECTION 8.03. Termination Fee. (a) In the event that this Agreement is terminated by Parent or the Company pursuant to Section 8.01(b)(i) (Outside Date) and at the time of such termination any Antitrust Law impediment exists, Parent shall pay the Company a reverse termination fee of $450,000,000; provided, however, that Parent shall have no obligation to divest assets generating more than $85,000,000 in annual EBITDA ("Burdensome Condition").`
  },
  {
    id: 'covenantshield',
    name: 'CovenantShield AI',
    badge: 'Private Credit & Leveraged Debt',
    tagline: 'J.Crew Trapdoors, EBITDA Add-Back Inflation & Collateral Leakage Detection',
    icon: Landmark,
    placeholder: 'Paste Credit Agreement negative covenants, Restricted Payments baskets, or Consolidated EBITDA definitions...',
    sampleText: `Section 6.04. Investments. The Borrower and its Restricted Subsidiaries may make Investments in Unrestricted Subsidiaries in an aggregate amount not to exceed the greater of $125,000,000 and 35% of Consolidated EBITDA, plus any amounts available under the General Restricted Payments Basket, including transfers of Material Intellectual Property provided such transfer is made for bona fide business purposes.`
  },
  {
    id: 'dealparity',
    name: 'DealParity AI',
    badge: 'M&A SPA & Working Capital',
    tagline: 'Net Working Capital Peg Manipulation, Earnout Loopholes & Indemnity Caps',
    icon: Scale,
    placeholder: 'Paste Stock Purchase Agreement (SPA) working capital definitions, earnout metrics, or indemnification caps...',
    sampleText: `Section 2.04. Working Capital Adjustment. "Net Working Capital" shall be calculated in accordance with GAAP consistently applied with the Seller's historical accounting practices; provided that deferred revenue liabilities shall be excluded from Current Liabilities, and obsolete inventory older than 180 days shall be valued at 100% of historical carrying cost.`
  }
];

const TIERS = [
  {
    id: 'free',
    name: 'Free Trial',
    price: '$0',
    period: '1 institutional audit',
    subtitle: 'Test any 1 of the 3 software engines once',
    highlight: false,
    cta: 'Active by Default',
    features: [
      '1 complimentary screening across any single engine',
      'High-level red-flag overview',
      'Strict IP trial protection (1 run total)',
      'No credit card required'
    ]
  },
  {
    id: 'base',
    name: 'Base Suite',
    price: '$79',
    period: '/month',
    subtitle: 'All 3 AI Software Engines Included (3-in-1)',
    highlight: false,
    cta: 'Subscribe — Base ($79/mo)',
    link: STRIPE_LINKS.base,
    features: [
      '3-in-1 Suite: ClauseVault AI + CovenantShield AI + DealParity AI',
      'Unlimited Base-tier red-flag screening across all 3 tools',
      'Executive risk summary & severity scoring',
      '1 personal license key (up to 2 devices)'
    ]
  },
  {
    id: 'advanced',
    name: 'Advanced Suite',
    price: '$120',
    period: '/month',
    subtitle: 'All 3 AI Software Engines Included (3-in-1)',
    highlight: true,
    badge: 'RECOMMENDED',
    cta: 'Subscribe — Advanced ($120/mo)',
    link: STRIPE_LINKS.advanced,
    features: [
      '3-in-1 Suite: ClauseVault AI + CovenantShield AI + DealParity AI',
      'Deep clause-by-clause forensic breakdown across all 3 tools',
      'Granular U.S. GAAP & legal precedent citations',
      'Targeted management & counterparty diligence questions',
      '1 personal license key (up to 2 devices)'
    ]
  },
  {
    id: 'buffett',
    name: 'Buffett IC Suite',
    price: '$300',
    period: '/month',
    subtitle: 'All 3 AI Software Engines Included (3-in-1)',
    highlight: false,
    cta: 'Subscribe — Buffett ($300/mo)',
    link: STRIPE_LINKS.buffett,
    features: [
      '3-in-1 Suite: ClauseVault AI + CovenantShield AI + DealParity AI',
      'Full Investment Committee (IC) Memorandum output',
      'Downside FCF, leverage & valuation multiple stress-test',
      'Institutional protective redlines ready for counsel',
      '1 personal license key (up to 2 devices)'
    ]
  }
];

function getOrCreateDeviceId() {
  let id = localStorage.getItem('vd_device_id');
  if (!id) {
    id = 'dev_' + Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
    localStorage.setItem('vd_device_id', id);
  }
  return id;
}

export default function App() {
  React.useEffect(() => {
    fetch('/api/visit', { method: 'POST' }).catch(() => {});
  }, []);
  const [selectedTool, setSelectedTool] = useState(TOOLS[0]);
  const [selectedTier, setSelectedTier] = useState('free');
  const [licenseKey, setLicenseKey] = useState('');
  const [documentText, setDocumentText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);

  useEffect(() => {
    const savedKey = localStorage.getItem('vd_license_key');
    if (savedKey) {
      setLicenseKey(savedKey);
      setSelectedTier('advanced');
    }
    const params = new URLSearchParams(window.location.search);
    if (params.get('checkout') === 'success') {
      setCheckoutSuccess(true);
    }
  }, []);

  const handleSaveKey = (val) => {
    const cleaned = val.trim().toUpperCase();
    setLicenseKey(cleaned);
    if (cleaned) {
      localStorage.setItem('vd_license_key', cleaned);
    } else {
      localStorage.removeItem('vd_license_key');
    }
  };

  const handleRunAudit = async () => {
    setError('');
    setResult(null);

    if (!documentText || documentText.trim().length < 40) {
      setError('Please paste at least 40 characters of contractual or financial text to run an institutional audit.');
      return;
    }

    if (selectedTier !== 'free' && !licenseKey.trim()) {
      setError('Please enter your Veritas Diligence License Key above, or switch to the Free Trial tier.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: selectedTool.id,
          tier: selectedTier,
          licenseKey: licenseKey.trim(),
          deviceId: getOrCreateDeviceId(),
          text: documentText
        })
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error || 'Audit failed. Please check your license key or try again.');
      } else {
        setResult(data.report);
        if (data.activeTier && data.activeTier !== 'free') {
          setSelectedTier(data.activeTier);
        }
      }
    } catch (err) {
      setError('Network error connecting to Veritas Diligence secure engine.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyReport = () => {
    if (!result) return;
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const CurrentIcon = selectedTool.icon;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-amber-500/30 selection:text-amber-200">
      {/* Top Institutional Bar */}
      <header className="border-b border-slate-800/80 bg-slate-950/90 backdrop-blur sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-slate-950 font-bold shadow-lg shadow-amber-500/20">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif text-lg font-bold tracking-wide text-white">VERITAS DILIGENCE</span>
                <span className="hidden sm:inline-block text-[10px] uppercase tracking-widest px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  Institutional AI Boutique
                </span>
              </div>
              <p className="text-[11px] text-slate-400 italic tracking-wider">Veni, Vidi, Diligence.</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <a
              href="#bespoke"
              className="hidden sm:inline-block text-xs sm:text-sm font-medium text-amber-400 hover:text-amber-300 transition"
            >
              Bespoke Audit
            </a>
            <a
              href="#pricing"
              className="text-xs sm:text-sm font-medium text-slate-300 hover:text-amber-400 transition"
            >
              3-in-1 Plans
            </a>
            <a
              href="#pricing"
              className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs sm:text-sm transition shadow-md shadow-amber-500/10"
            >
              Get Suite Access
            </a>
          </div>
        </div>
      </header>

      {/* Checkout Success Banner */}
      {checkoutSuccess && (
        <div className="bg-emerald-950/90 border-b border-emerald-500/40 px-4 py-3 text-center text-sm text-emerald-200">
          <span className="font-semibold text-emerald-400">Subscription Confirmed:</span> Your unified 3-in-1 License Key (unlocking ClauseVault AI, CovenantShield AI & DealParity AI) has been sent to your email. Paste it in the License Key box below.
        </div>
      )}

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs text-amber-400 mb-5">
          <Layers className="w-3.5 h-3.5" />
          <span>One Unified License • Three Specialized Institutional AI Engines</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-white max-w-4xl mx-auto leading-tight">
          Forensic Legal & Financial Diligence Before Capital Is Committed.
        </h1>
        <p className="mt-4 text-slate-400 max-w-2xl mx-auto text-sm sm:text-base leading-relaxed">
          Detect hidden antitrust traps, J.Crew debt leakages, and working capital manipulation in seconds. Every paid membership unlocks <strong className="text-slate-200">all three software engines</strong> under a single license key.
        </p>
      </section>

      {/* Interactive Workbench */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        {/* 3 Software Engine Selector */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {TOOLS.map((tool) => {
            const Icon = tool.icon;
            const active = selectedTool.id === tool.id;
            return (
              <button
                key={tool.id}
                onClick={() => {
                  setSelectedTool(tool);
                  setResult(null);
                  setError('');
                }}
                className={`text-left p-5 rounded-xl border transition-all ${
                  active
                    ? 'bg-slate-900/95 border-amber-500/70 shadow-lg shadow-amber-500/10'
                    : 'bg-slate-900/40 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2.5">
                    <div className={`p-2 rounded-lg ${active ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-amber-400'}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="font-serif font-bold text-base text-white">{tool.name}</span>
                  </div>
                  <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                    {tool.badge}
                  </span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">{tool.tagline}</p>
              </button>
            );
          })}
        </div>

        {/* Control Bar: Tier & License Key */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 mb-6 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs uppercase tracking-wider text-slate-400 mr-1 flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-amber-400" />
              Analysis Depth:
            </span>
            {[
              { id: 'free', label: 'Free Trial (1x)' },
              { id: 'base', label: 'Base ($79)' },
              { id: 'advanced', label: 'Advanced ($120)' },
              { id: 'buffett', label: 'Buffett IC ($300)' }
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setSelectedTier(t.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                  selectedTier === t.id
                    ? 'bg-amber-500 text-slate-950 font-semibold'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-amber-400 shrink-0" />
            <input
              type="text"
              value={licenseKey}
              onChange={(e) => handleSaveKey(e.target.value)}
              placeholder="Enter 3-in-1 License Key (e.g. VD-XXXX-XXXX)"
              className="w-full sm:w-72 bg-slate-950 border border-slate-700 focus:border-amber-500 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 outline-none"
            />
          </div>
        </div>

        {/* Input & Output Split */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Document Input */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <CurrentIcon className="w-4 h-4 text-amber-400" />
                <h2 className="font-semibold text-sm text-white">{selectedTool.name} — Source Clause / Filing</h2>
              </div>
              <button
                onClick={() => setDocumentText(selectedTool.sampleText)}
                className="text-xs text-amber-400 hover:text-amber-300 underline underline-offset-2"
              >
                Load Institutional Sample
              </button>
            </div>

            <textarea
              value={documentText}
              onChange={(e) => setDocumentText(e.target.value)}
              placeholder={selectedTool.placeholder}
              rows={13}
              className="w-full flex-1 bg-slate-950 border border-slate-800 focus:border-amber-500/60 rounded-lg p-3.5 text-xs sm:text-sm text-slate-200 placeholder-slate-600 outline-none resize-none font-mono leading-relaxed"
            />

            {error && (
              <div className="mt-3 p-3 rounded-lg bg-red-950/60 border border-red-500/40 flex items-start gap-2 text-xs text-red-200">
                <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              onClick={handleRunAudit}
              disabled={loading}
              className="mt-4 w-full py-3 px-4 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 disabled:opacity-50 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition shadow-lg shadow-amber-500/15"
            >
              {loading ? (
                <>
                  <Sparkles className="w-4 h-4 animate-spin" />
                  Running Forensic Diligence...
                </>
              ) : (
                <>
                  <ShieldAlert className="w-4 h-4" />
                  Execute {selectedTool.name} Audit
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>

          {/* Audit Memorandum Output */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-emerald-400" />
                <h2 className="font-semibold text-sm text-white">Institutional Diligence Memorandum</h2>
              </div>
              {result && (
                <button
                  onClick={handleCopyReport}
                  className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied' : 'Copy Memo'}
                </button>
              )}
            </div>

            <div className="flex-1 bg-slate-950 border border-slate-800 rounded-lg p-4 overflow-y-auto min-h-[320px] max-h-[520px]">
              {result ? (
                <div className="prose prose-invert prose-sm max-w-none whitespace-pre-wrap text-slate-200 leading-relaxed text-xs sm:text-sm">
                  {result}
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 px-6 py-12">
                  <ShieldAlert className="w-10 h-10 text-slate-700 mb-3" />
                  <p className="text-sm font-medium text-slate-400">Ready for Institutional Review</p>
                  <p className="text-xs mt-1 max-w-sm">
                    Select any of the 3 engines above, paste contractual language or click "Load Institutional Sample", and run your audit.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Pricing Section: Explicitly 3-in-1 Suite */}
        <section id="pricing" className="mt-20 pt-10 border-t border-slate-800/80">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-xs font-semibold text-amber-400 mb-4">
              <Layers className="w-3.5 h-3.5" />
              <span>1 LICENSE = ALL 3 SOFTWARE ENGINES INCLUDED</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-4xl font-bold text-white">
              Unified 3-in-1 Boutique Memberships
            </h2>
            <p className="mt-3 text-slate-400 text-sm sm:text-base">
              You do not pay per tool. Every paid subscription delivers a single personal license key that unlocks <strong className="text-white">ClauseVault AI</strong>, <strong className="text-white">CovenantShield AI</strong>, and <strong className="text-white">DealParity AI</strong> simultaneously across up to 2 devices.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {TIERS.map((tier) => (
              <div
                key={tier.id}
                className={`rounded-2xl p-6 flex flex-col justify-between border ${
                  tier.highlight
                    ? 'bg-slate-900 border-amber-500/80 shadow-xl shadow-amber-500/10 relative'
                    : 'bg-slate-900/50 border-slate-800'
                }`}
              >
                {tier.badge && (
                  <span className="absolute -top-3 right-5 px-3 py-0.5 rounded-full bg-slate-950 text-amber-400 border border-amber-500/50 text-[10px] font-semibold tracking-wider uppercase">
                    {tier.badge}
                  </span>
                )}

                <div>
                  <h3 className="font-serif text-xl font-bold text-white">{tier.name}</h3>
                  <p className="text-xs text-amber-400 font-medium mt-1">{tier.subtitle}</p>

                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-3xl font-bold text-white">{tier.price}</span>
                    <span className="text-xs text-slate-400">{tier.period}</span>
                  </div>

                  <ul className="mt-6 space-y-3">
                    {tier.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-300 leading-relaxed">
                        <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8">
                  {tier.link ? (
                    <a
                      href={tier.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`w-full py-2.5 px-4 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                        tier.highlight
                          ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                          : 'bg-slate-800 hover:bg-slate-700 text-white'
                      }`}
                    >
                      {tier.cta}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <button
                      onClick={() => {
                        setSelectedTier('free');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="w-full py-2.5 px-4 rounded-lg text-xs font-semibold bg-slate-800/70 text-slate-300 hover:bg-slate-800 transition"
                    >
                      {tier.cta}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Institutional Analyst-Verified Diligence & Formspree Contact */}
        <section id="bespoke" className="mt-20 pt-10 border-t border-slate-800/80">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-xs font-semibold text-amber-400 mb-4">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>HUMAN-VERIFIED • BUY-SIDE GRADE</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-4xl font-bold text-white">
              Institutional-Grade, Analyst-Verified Diligence
            </h2>
            <p className="mt-3 text-slate-400 text-sm sm:text-base leading-relaxed">
              Software flags the clauses. Senior experience prices the risk. Built for active investors, boutique funds, and family offices who need Investment-Committee-ready footnote verification on top of Veritas Diligence.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {/* Card 1: Bespoke Single-Filing Deep-Dive */}
            <div className="rounded-2xl p-6 flex flex-col justify-between bg-slate-900 border border-amber-500/70 shadow-xl shadow-amber-500/10 relative">
              <span className="absolute -top-3 right-5 px-3 py-0.5 rounded-full bg-slate-950 text-amber-400 border border-amber-500/50 text-[10px] font-semibold tracking-wider uppercase">
                Founding Client Rate
              </span>
              <div>
                <h3 className="font-serif text-xl font-bold text-white">Bespoke Single-Filing Deep-Dive</h3>
                <p className="text-xs text-amber-400 font-medium mt-1">Conducted personally by a senior credit &amp; forensic analyst</p>
                <div className="mt-4 flex items-baseline gap-2.5">
                  <span className="text-lg font-medium text-slate-500 line-through">$500</span>
                  <span className="text-3xl font-bold text-white">$350</span>
                  <span className="text-xs text-slate-400">one-time · 48-hour turnaround</span>
                </div>
                <ul className="mt-6 space-y-3">
                  <li className="flex items-start gap-2.5 text-xs text-slate-300 leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>Investment-Committee-ready PDF memo (4–6 pages)</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-xs text-slate-300 leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>Off-balance-sheet SPE &amp; VIE consolidation testing (ASC 810)</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-xs text-slate-300 leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>Revenue recognition shifts (ASC 606) &amp; covenant trap analysis</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-xs text-slate-300 leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>True economic leverage: leases, contingent liabilities &amp; FCF vs. GAAP gap</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-xs text-slate-300 leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>Direct follow-up Q&amp;A on the findings</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Card 2: Fractional Senior Analyst Retainer */}
            <div className="rounded-2xl p-6 flex flex-col justify-between bg-slate-900/50 border border-slate-800">
              <div>
                <h3 className="font-serif text-xl font-bold text-white">Fractional Senior Analyst Retainer</h3>
                <p className="text-xs text-amber-400 font-medium mt-1">Dedicated ongoing diligence for active portfolios</p>
                <div className="mt-4 flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-white">From $1,500</span>
                  <span className="text-xs text-slate-400">/month · limited capacity</span>
                </div>
                <ul className="mt-6 space-y-3">
                  <li className="flex items-start gap-2.5 text-xs text-slate-300 leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>Ongoing 10-K / 10-Q watchlist monitoring</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-xs text-slate-300 leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>Priority teardowns on newly released SEC filings</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-xs text-slate-300 leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>Custom credit risk memos &amp; direct analyst access</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Principal Analyst Bio (Trust Block) */}
          <div className="max-w-3xl mx-auto mb-10 rounded-xl bg-slate-900/50 border border-slate-800 p-6 flex flex-col sm:flex-row items-start gap-5">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center shrink-0">
              <UserCheck className="w-6 h-6 text-amber-400" />
            </div>
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <h3 className="font-serif text-lg font-bold text-white">Jacopo Gazzaneo</h3>
                <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  Founder &amp; Principal Analyst
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed mb-3">
                Investment &amp; Due Diligence Analyst at <strong className="text-white">SBG</strong>, specializing in the intersection of <strong className="text-white">corporate law, forensic credit analysis, and financial modeling</strong>. Master&apos;s Degree in Law (LL.M. equiv.) and CFI Financial Analysis &amp; Modeling certified. Background across corporate finance, debt sustainability (DSCR), and NPL/Real Estate asset evaluation. <strong className="text-white">Independent Trader &amp; Value Investor (2018–Present)</strong> and builder of proprietary AI legal-financial diligence engines.
              </p>
              <p className="text-xs text-slate-400 leading-relaxed mb-4">
                Every bespoke $350 memorandum and retainer teardown is reviewed and signed off personally—no outsourced juniors, strict confidentiality.
              </p>
              <div className="flex flex-wrap items-center gap-4 text-xs">
                <a
                  href="https://www.linkedin.com/in/jacopo-gazzaneo-347852411"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-amber-400 hover:text-amber-300 transition inline-flex items-center gap-1 font-medium"
                >
                  LinkedIn Profile
                  <ExternalLink className="w-3 h-3" />
                </a>
                <a
                  href="https://x.com/Diligence_ai"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-300 hover:text-amber-400 transition inline-flex items-center gap-1"
                >
                  X (@Diligence_ai)
                  <ExternalLink className="w-3 h-3" />
                </a>
                <a
                  href="https://www.reddit.com/user/Kitchen_Bat8816/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-300 hover:text-amber-400 transition inline-flex items-center gap-1"
                >
                  Reddit Research
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>

          {/* Contact Form (Formspree) */}
          <div className="max-w-2xl mx-auto rounded-2xl bg-slate-900/70 border border-slate-800 p-6 sm:p-8">
            <h3 className="font-serif text-xl font-bold text-white text-center mb-1">
              Request an Audit or Reserve a Slot
            </h3>
            <p className="text-xs text-slate-400 text-center mb-6">
              Replies directly from the principal analyst within 24 hours.
            </p>
            <form action="https://formspree.io/f/mdezlzev" method="POST" className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Your Name / Firm</label>
                  <input
                    type="text"
                    name="name"
                    required
                    placeholder="e.g. Marco Rossi / Alpha Capital"
                    className="w-full bg-slate-950 border border-slate-700 focus:border-amber-500 rounded-lg px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    required
                    placeholder="name@firm.com"
                    className="w-full bg-slate-950 border border-slate-700 focus:border-amber-500 rounded-lg px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Service Type</label>
                <select
                  name="service"
                  className="w-full bg-slate-950 border border-slate-700 focus:border-amber-500 rounded-lg px-3.5 py-2.5 text-xs sm:text-sm text-white outline-none"
                >
                  <option value="Bespoke Single-Filing Deep-Dive ($350 Founding Rate)">Bespoke Single-Filing Deep-Dive ($350 Founding Rate)</option>
                  <option value="Fractional Senior Analyst Retainer ($1,500/mo)">Fractional Senior Analyst Retainer ($1,500/mo)</option>
                  <option value="Custom Question">Custom Question</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Ticker, Filing or Question</label>
                <textarea
                  name="message"
                  rows={4}
                  required
                  placeholder="e.g. $AVGO FY26 10-K, credit agreement review, or specific footnote question..."
                  className="w-full bg-slate-950 border border-slate-700 focus:border-amber-500 rounded-lg px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 outline-none resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 px-4 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition shadow-lg shadow-amber-500/15"
              >
                Request Audit / Reserve Slot
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-10 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-xs text-slate-500">
          <div className="text-center md:text-left">
            <p className="font-serif text-sm font-bold text-slate-300 tracking-wide">VERITAS DILIGENCE</p>
            <p className="italic text-slate-500 mt-0.5">Veni, Vidi, Diligence. · Independent Legal &amp; Financial Research</p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5">
            <a href="#pricing" className="hover:text-amber-400 transition">3-in-1 Plans</a>
            <a href="#bespoke" className="hover:text-amber-400 transition inline-flex items-center gap-1">
              <Mail className="w-3.5 h-3.5" />
              Contact / Bespoke Audit
            </a>
            <a
              href="https://www.linkedin.com/in/jacopo-gazzaneo-347852411"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-amber-400 transition inline-flex items-center gap-1"
            >
              LinkedIn
              <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href="https://x.com/Diligence_ai"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-amber-400 transition inline-flex items-center gap-1"
            >
              X (@Diligence_ai)
              <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href="https://www.reddit.com/user/Kitchen_Bat8816/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-amber-400 transition inline-flex items-center gap-1"
            >
              Reddit Research
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <p className="text-[11px] text-slate-600 text-center md:text-right max-w-xs">
            Institutional AI decision-support software. Not legal, tax, or investment advice.
          </p>
        </div>
      </footer>
    </div>
  );
}
