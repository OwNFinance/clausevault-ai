import crypto from 'crypto';

export const config = {
  api: {
    bodyParser: false
  }
};

async function getRawBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks);
}

function generateLicenseKey() {
  const part1 = crypto.randomBytes(2).toString('hex').toUpperCase();
  const part2 = crypto.randomBytes(2).toString('hex').toUpperCase();
  const part3 = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `VD-${part1}-${part2}-${part3}`;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL;
  const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;
  const WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET;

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

  const rawBody = await getRawBody(req);
  const rawString = rawBody.toString('utf8');

  // Optional signature verification when STRIPE_WEBHOOK_SECRET is configured
  if (WEBHOOK_SECRET) {
    const sigHeader = req.headers['stripe-signature'];
    if (!sigHeader) {
      return res.status(400).json({ error: 'Missing stripe-signature header' });
    }
    const elements = sigHeader.split(',');
    const timestampPart = elements.find((e) => e.startsWith('t='));
    const sigPart = elements.find((e) => e.startsWith('v1='));
    if (!timestampPart || !sigPart) {
      return res.status(400).json({ error: 'Invalid stripe-signature format' });
    }
    const timestamp = timestampPart.split('=')[1];
    const expectedSig = crypto
      .createHmac('sha256', WEBHOOK_SECRET)
      .update(`${timestamp}.${rawString}`)
      .digest('hex');

    if (expectedSig !== sigPart.split('=')[1]) {
      return res.status(400).json({ error: 'Invalid webhook signature' });
    }
  }

  let event;
  try {
    event = JSON.parse(rawString);
  } catch {
    return res.status(400).json({ error: 'Invalid JSON payload' });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const amountTotal = (session.amount_total || 0) / 100;
    const customerEmail = session.customer_details?.email || session.customer_email || 'unknown';
    const subscriptionId = session.subscription || session.id;

    let tier = 'base';
    if (amountTotal >= 250) {
      tier = 'buffett';
    } else if (amountTotal >= 100) {
      tier = 'advanced';
    }

    const newKey = generateLicenseKey();
    const record = {
      key: newKey,
      tier,
      status: 'active',
      email: customerEmail,
      subscriptionId,
      devices: [],
      createdAt: new Date().toISOString()
    };

    await redisCmd(['SET', `license:${newKey}`, JSON.stringify(record)]);
    if (subscriptionId) {
      await redisCmd(['SET', `sub:${subscriptionId}`, newKey]);
    }
  }

  if (event.type === 'customer.subscription.deleted') {
    const sub = event.data.object;
    const subId = sub.id;
    const linkedKey = await redisCmd(['GET', `sub:${subId}`]);
    if (linkedKey) {
      const rawLicense = await redisCmd(['GET', `license:${linkedKey}`]);
      if (rawLicense) {
        const licenseData = typeof rawLicense === 'string' ? JSON.parse(rawLicense) : rawLicense;
        licenseData.status = 'canceled';
        await redisCmd(['SET', `license:${linkedKey}`, JSON.stringify(licenseData)]);
      }
    }
  }

  return res.status(200).json({ received: true });
}
