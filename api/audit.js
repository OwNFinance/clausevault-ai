export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { tool, tier, licenseKey, deviceId, text } = req.body || {};

  if (!text || text.trim().length < 40) {
    return res.status(400).json({ error: 'Please provide at least 40 characters of contractual or financial text.' });
  }

  const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL;
  const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;
  const GEMINI_KEY = process.env.GEMINI_API_KEY;

  if (!REDIS_URL || !REDIS_TOKEN || !GEMINI_KEY) {
    return res.status(500).json({ error: 'Server environment variables not configured yet.' });
  }

  async function redisCmd(commandArray) {
    const r = await fetch(REDIS_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${REDIS_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(commandArray)
    });
    const data = await r.json();
    return data.result;
  }

  let activeTier = 'free';

  if (tier === 'free' && !licenseKey) {
    const forwarded = req.headers['x-forwarded-for'];
    const ip = forwarded ? forwarded.split(',')[0].trim() : 'unknown_ip';
    const ipKey = `trial_ip:${ip}`;
    const alreadyUsed = await redisCmd(['GET', ipKey]);

    if (alreadyUsed) {
      return res.status(403).json({
        error: 'Free Trial limit reached for this network (1 institutional audit per IP). Subscribe to any 3-in-1 plan below to unlock unlimited audits.'
      });
    }
    await redisCmd(['SET', ipKey, '1']);
    activeTier = 'free';
  } else {
    if (!licenseKey) {
      return res.status(401).json({ error: 'License Key required for paid tiers.' });
    }

    const cleanKey = licenseKey.trim().toUpperCase();
    const rawLicense = await redisCmd(['GET', `license:${cleanKey}`]);

    if (!rawLicense) {
      return res.status(403).json({ error: 'Invalid or inactive License Key. Check your email or subscription status.' });
    }

    let licenseData;
    try {
      licenseData = typeof rawLicense === 'string' ? JSON.parse(rawLicense) : rawLicense;
    } catch {
      return res.status(500).json({ error: 'Corrupted license record.' });
    }

    if (licenseData.status !== 'active') {
      return res.status(403).json({ error: 'This subscription has been canceled or suspended.' });
    }

    const devices = Array.isArray(licenseData.devices) ? licenseData.devices : [];
    const currentDevice = deviceId || 'default_device';

    if (!devices.includes(currentDevice)) {
      if (devices.length >= 2) {
        return res.status(403).json({
          error: 'Device limit reached (maximum 2 devices per personal license). Contact support to reset devices.'
        });
      }
      devices.push(currentDevice);
      licenseData.devices = devices;
      await redisCmd(['SET', `license:${cleanKey}`, JSON.stringify(licenseData)]);
    }

    activeTier = licenseData.tier || 'base';
  }

  const toolPrompts = {
    clausevault:
      'You are ClauseVault AI, an institutional M&A Antitrust & SEC 10-K/Merger Agreement forensic analyst. Analyze hidden liabilities, reverse termination fee loopholes, burdensome condition caps, and Material Adverse Effect (MAE) carve-outs.',
    covenantshield:
      'You are CovenantShield AI, an institutional Private Credit & Leveraged Finance analyst. Detect J.Crew / Serta collateral leakage trapdoors, Unrestricted Subsidiary IP transfers, EBITDA add-back inflation, and Restricted Payment basket stacking.',
    dealparity:
      'You are DealParity AI, an institutional M&A Stock Purchase Agreement (SPA) & Working Capital specialist. Detect Net Working Capital (NWC) peg manipulation, deferred revenue exclusions, obsolete inventory overvaluation, earnout loopholes, and indemnification cap asymmetries.'
  };

  const tierInstructions = {
    free: 'Provide a crisp, high-level Red-Flag Screening Memorandum (max 350 words) highlighting the top 2 traps and overall Risk Rating (LOW / MODERATE / HIGH / CRITICAL).',
    base: 'Provide a structured Executive Red-Flag Screening Memorandum covering: 1) Overall Risk Rating, 2) Key Contractual Traps & Economic Exposure, 3) Immediate Actionable Takeaways.',
    advanced:
      'Provide a deep Institutional Diligence Report covering: 1) Overall Risk Rating & Economic Impact, 2) Clause-by-Clause Forensic Breakdown with U.S. GAAP / Delaware M&A legal precedent context, 3) 5 Targeted Diligence Questions to ask management/counterparty counsel.',
    buffett:
      'Provide a full Institutional Investment Committee (IC) Memorandum in the disciplined capital-preservation style of Warren Buffett & Charlie Munger: 1) Executive IC Verdict & Risk Score, 2) Downside Free Cash Flow, Leverage & Valuation Multiple Stress-Test, 3) Deep Forensic Legal/GAAP Breakdown, 4) Counterparty Diligence Interrogation List, 5) Exact Protective Contractual Redline Language ready for legal counsel.'
  };

  const systemPrompt = `${toolPrompts[tool] || toolPrompts.clausevault}\n\n${tierInstructions[activeTier] || tierInstructions.base}\n\nWrite in authoritative, institutional Wall Street English. Use clear headings and bullet points.`;

  try {
    const models = ['gemini-3.5-flash-lite', 'gemini-3.5-flash'];
    let lastError = 'AI engine returned an empty response.';

    for (const modelName of models) {
      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(GEMINI_KEY.trim())}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                role: 'user',
                parts: [{ text: `${systemPrompt}\n\n--- SOURCE DOCUMENT TEXT ---\n${text}` }]
              }
            ],
            generationConfig: {
              temperature: 0.2,
              maxOutputTokens: 4096
            }
          })
        }
      );

      const geminiData = await geminiRes.json();

      if (geminiRes.ok && !geminiData.error) {
        const report = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (report) {
          return res.status(200).json({ report, activeTier });
        }
      } else {
        lastError = geminiData?.error?.message || `HTTP ${geminiRes.status}`;
      }
    }

    return res.status(502).json({ error: `Gemini API Error: ${lastError}` });
  } catch (err) {
    console.error('Audit Handler Exception:', err);
    return res.status(500).json({ error: `Error communicating with AI diligence engine: ${err.message}` });
  }
}
