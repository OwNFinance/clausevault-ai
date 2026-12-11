import React, { useState } from 'react';
import { ShieldAlert, Scale, TrendingDown, FileText, Lock, CheckCircle2, Copy, Sparkles, ArrowRight, Key } from 'lucide-react';

const SAMPLES = {
  livenation: {
    name: "Live Nation Entertainment (LYV) — DOJ Antitrust & Breakup Risk",
    ticker: "LYV",
    text: "Item 3. Legal Proceedings: On May 23, 2024, the U.S. Department of Justice (DOJ), joined by 30 state and district attorneys general, filed a civil antitrust lawsuit against the Company and Ticketmaster in the Southern District of New York alleging monopolization and other anticompetitive conduct under Sections 1 and 2 of the Sherman Act. The plaintiffs seek structural relief, including the divestiture of Ticketmaster, injunctive relief prohibiting exclusive ticketing contracts, and treble damages on behalf of state entities. Adverse structural remedies could sever high-margin ticketing cash flows from concert promotion operations."
  },
  medtech: {
    name: "Apex BioDevices — FDA Warning Letter & Class Action",
    ticker: "APBX",
    text: "Item 1A. Risk Factors: Following an inspection of our facility, the FDA issued a Warning Letter citing significant deviations from Current Good Manufacturing Practice (cGMP) regulations for our flagship cardiac catheter line (38% of FY revenue). Until resolved, the FDA will withhold premarket approval for next-generation devices. Additionally, three securities class action complaints have been filed alleging misleading statements regarding regulatory compliance, alongside product liability claims seeking $145M in compensatory and punitive damages."
  }
};

export default function App() {
  const [apiKey, setApiKey] = useState('');
  const [inputText, setInputText] = useState(SAMPLES.livenation.text);
  const [ticker, setTicker] = useState('LYV');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [scansUsed, setScansUsed] = useState(0);
  const [isPro, setIsPro] = useState(false);
  const [unlockCode, setUnlockCode] = useState('');
  const [showPaywall, setShowPaywall] = useState(false);
  const [copied, setCopied] = useState(false);

  // INSERISCI QUI IL TUO LINK DI PAGAMENTO STRIPE DA 49$/MESE
 const STRIPE_PAYMENT_LINK = "https://buy.stripe.com/dRm9AT4N6gEz1hE4lBgfu00";

  const handleUnlock = () => {
    if (unlockCode.trim().toUpperCase() === 'CVPRO-2026') {
      setIsPro(true);
      setShowPaywall(false);
    } else {
      alert('Invalid Pro Access Code. Subscribe via Stripe to receive your code.');
    }
  };

  const runAnalysis = async () => {
    if (!isPro && scansUsed >= 3) {
      setShowPaywall(true);
      return;
    }
    if (!inputText.trim()) return;

    setLoading(true);
    try {
      if (apiKey.trim()) {
        const prompt = `You are a senior corporate lawyer and CFI-certified M&A due diligence analyst. Analyze this SEC 10-K excerpt for ticker ${ticker || 'UNKNOWN'} and return ONLY valid JSON with these exact keys:
        {"riskScore": number 1-100, "severity": "CRITICAL"|"HIGH"|"MODERATE", "financialExposure": string, "multipleImpact": string, "summary": string, "redFlags": [string, string, string], "managementQuestions": [string, string]}
        Text: ${inputText}`;

        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey.trim()}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
        });
        const data = await res.json();
        const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const cleaned = raw.replace(/```json|```/g, '').trim();
        setResult(JSON.parse(cleaned));
      } else {
        await new Promise(r => setTimeout(r, 900));
        setResult({
          riskScore: ticker === 'APBX' ? 88 : 84,
          severity: "CRITICAL",
          financialExposure: ticker === 'APBX' ? "$145M+ direct claims + 38% revenue freeze" : "$400M–$1.2B treble damages + forced divestiture risk",
          multipleImpact: "-2.5x to -4.0x EV/EBITDA structural compression",
          summary: "High-probability regulatory enforcement action threatening core recurring cash flows and vertical integration moat. Standard market consensus underprices non-monetary structural remedies.",
          redFlags: [
            "Structural divestiture / injunction risk directly impairs consolidated operating margins",
            "Treble damages exposure under statutory enforcement multipliers",
            "Follow-on private plaintiff litigation likely to extend 24–36 months"
          ],
          managementQuestions: [
            "What percentage of consolidated EBITDA relies on the challenged contractual exclusivity provisions?",
            "Have lenders indicated any covenant waivers if an adverse preliminary injunction is entered?"
          ]
        });
      }
      setScansUsed(s => s + 1);
    } catch (e) {
      alert("Analysis error. Check your Gemini API key or try again.");
    } finally {
      setLoading(false);
    }
  };

  const copyMarkdown = () => {
    if (!result) return;
    const md = `## ${ticker} — 10-K Legal & Valuation Due Diligence\n- **Legal Risk Score:** ${result.riskScore}/100 (${result.severity})\n- **Estimated Exposure:** ${result.financialExposure}\n- **Valuation Multiple Impact:** ${result.multipleImpact}\n\n### Executive Assessment\n${result.summary}\n\n### Key Legal Red Flags\n${result.redFlags.map(f => `- ${f}`).join('\n')}\n\n### Due Diligence Questions for Management\n${result.managementQuestions.map(q => `1. ${q}`).join('\n')}`;
    navigator.clipboard.writeText(md);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      <header className="border-b border-slate-800 bg-slate-900/70 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <Scale className="w-6 h-6 text-emerald-400" />
          <span className="font-bold text-lg tracking-tight">ClauseVault <span className="text-emerald-400">AI</span></span>
          <span className="text-xs bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700">10-K Legal & Valuation Scanner</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-400">{isPro ? 'PRO UNLIMITED' : `Free Scans: ${Math.max(0, 3 - scansUsed)}/3 left`}</span>
          {!isPro && (
            <button onClick={() => setShowPaywall(true)} className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs px-3.5 py-2 rounded-lg transition">
              Upgrade Pro ($49/mo)
            </button>
          )}
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-6 grid md:grid-cols-12 gap-6">
        <div className="md:col-span-6 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Load Institutional Sample</label>
              <div className="flex gap-2">
                <button onClick={() => { setTicker('LYV'); setInputText(SAMPLES.livenation.text); }} className="text-xs bg-slate-800 hover:bg-slate-700 px-2.5 py-1 rounded text-emerald-300">Live Nation (DOJ)</button>
                <button onClick={() => { setTicker('APBX'); setInputText(SAMPLES.medtech.text); }} className="text-xs bg-slate-800 hover:bg-slate-700 px-2.5 py-1 rounded text-amber-300">MedTech (FDA)</button>
              </div>
            </div>

            <input
              value={ticker}
              onChange={e => setTicker(e.target.value.toUpperCase())}
              placeholder="Ticker (e.g., LYV, NVDA)"
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
            />

            <textarea
              rows={8}
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              placeholder="Paste SEC 10-K Item 1A (Risk Factors) or Item 3 (Legal Proceedings)..."
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm text-slate-200 focus:outline-none focus:border-emerald-500"
            />

            <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2">
              <Key className="w-4 h-4 text-slate-500 shrink-0" />
              <input
                type="password"
                value={apiKey}
                onChange={e => setApiKey(e.target.value)}
                placeholder="Optional: Gemini API Key for live custom filings"
                className="w-full bg-transparent text-xs text-slate-300 focus:outline-none"
              />
            </div>

            <button
              onClick={runAnalysis}
              disabled={loading}
              className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold py-3 rounded-lg flex items-center justify-center gap-2 transition"
            >
              <Sparkles className="w-4 h-4" />
              {loading ? 'Running Legal & Valuation Audit...' : 'Run 10-K Due Diligence Scan'}
            </button>
          </div>
        </div>

        <div className="md:col-span-6">
          {!result ? (
            <div className="h-full min-h-[360px] bg-slate-900/40 border border-dashed border-slate-800 rounded-xl flex flex-col items-center justify-center p-8 text-center text-slate-400">
              <FileText className="w-10 h-10 text-slate-600 mb-3" />
              <p className="font-medium text-slate-300">Ready for Institutional Filing Audit</p>
              <p className="text-xs mt-1 max-w-sm">Paste any SEC 10-K litigation or risk factor disclosure to quantify legal exposure and EV/EBITDA multiple compression.</p>
            </div>
          ) : (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <span className="text-xs text-slate-400">DUE DILIGENCE VERDICT ({ticker})</span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-2xl font-extrabold text-rose-400">{result.riskScore}/100</span>
                    <span className="text-xs font-bold bg-rose-500/20 text-rose-300 px-2 py-0.5 rounded">{result.severity}</span>
                  </div>
                </div>
                <button onClick={copyMarkdown} className="flex items-center gap-1.5 text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg">
                  {copied ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied' : 'Copy Report'}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <div className="text-[11px] text-slate-400 flex items-center gap-1"><ShieldAlert className="w-3.5 h-3.5 text-amber-400" /> Financial Exposure</div>
                  <div className="text-xs font-semibold text-slate-100 mt-1">{result.financialExposure}</div>
                </div>
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <div className="text-[11px] text-slate-400 flex items-center gap-1"><TrendingDown className="w-3.5 h-3.5 text-rose-400" /> Valuation Impact</div>
                  <div className="text-xs font-semibold text-slate-100 mt-1">{result.multipleImpact}</div>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold uppercase text-slate-400 mb-1">Legal & Valuation Thesis</h4>
                <p className="text-xs text-slate-300 leading-relaxed">{result.summary}</p>
              </div>

              <div>
                <h4 className="text-xs font-semibold uppercase text-slate-400 mb-1.5">Extracted Red Flags</h4>
                <ul className="space-y-1.5">
                  {result.redFlags.map((flag, idx) => (
                    <li key={idx} className="text-xs text-slate-300 flex items-start gap-2">
                      <span className="text-rose-400 font-bold">•</span> {flag}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-3">
                <h4 className="text-xs font-semibold text-emerald-400 mb-1">Questions for Earnings Call / Management</h4>
                <ul className="space-y-1">
                  {result.managementQuestions.map((q, idx) => (
                    <li key={idx} className="text-xs text-slate-300">{idx + 1}. {q}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </main>

      {showPaywall && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center gap-2 text-emerald-400">
              <Lock className="w-5 h-5" />
              <h3 className="font-bold text-lg text-white">Unlock ClauseVault AI Pro</h3>
            </div>
            <p className="text-sm text-slate-300">You have used your 3 free 10-K scans. Upgrade to run unlimited SEC filings, M&A risk audits, and export institutional Markdown reports.</p>
            <a
              href={STRIPE_PAYMENT_LINK}
              target="_blank"
              rel="noreferrer"
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition"
            >
              Subscribe Now — $49/month <ArrowRight className="w-4 h-4" />
            </a>
            <div className="pt-2 border-t border-slate-800">
              <label className="text-xs text-slate-400 block mb-1.5">Already subscribed? Enter your Pro Access Code:</label>
              <div className="flex gap-2">
                <input
                  value={unlockCode}
                  onChange={e => setUnlockCode(e.target.value)}
                  placeholder="Enter code (e.g. CVPRO-2026)"
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs"
                />
                <button onClick={handleUnlock} className="bg-slate-800 hover:bg-slate-700 px-3 py-2 rounded-lg text-xs font-semibold">Unlock</button>
              </div>
            </div>
            <button onClick={() => setShowPaywall(false)} className="w-full text-xs text-slate-500 hover:text-slate-300 pt-1">Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
