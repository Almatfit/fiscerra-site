// Vercel serverless function: receives the Contact page quote form and
// creates or updates the contact in the Fiscerra GoHighLevel sub-account.
// Needs two environment variables in Vercel (Settings > Environment Variables):
//   GHL_TOKEN        Private Integration token (View/Edit Contacts scopes)
//   GHL_LOCATION_ID  The Fiscerra sub-account (location) ID
const API = 'https://services.leadconnectorhq.com';
const TAG = 'website quote';

const clean = (v, max = 200) => String(v ?? '').trim().slice(0, max);

function usPhone(raw) {
  const d = raw.replace(/\D/g, '');
  if (d.length === 10) return '+1' + d;
  if (d.length === 11 && d.startsWith('1')) return '+' + d;
  return '';
}

async function ghl(path, body) {
  const res = await fetch(API + path, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.GHL_TOKEN}`,
      Version: '2021-07-28',
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`GHL ${path} ${res.status}: ${JSON.stringify(data).slice(0, 300)}`);
  return data;
}

module.exports = async (req, res) => {
  const wantsJson = (req.headers.accept || '').includes('application/json');
  const reply = (status, ok, message) => {
    if (wantsJson) return res.status(status).json({ ok, message });
    res.writeHead(303, { Location: ok ? '/contact?sent=1#contact-form' : '/contact?error=1#contact-form' });
    return res.end();
  };

  if (req.method !== 'POST') return res.status(405).json({ ok: false, message: 'Method not allowed' });

  const b = req.body || {};
  if (clean(b._gotcha)) return reply(200, true, 'Thanks!'); // spam bot

  const name = clean(b.name, 100);
  const email = clean(b.email, 150).toLowerCase();
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return reply(400, false, 'Please add your name and a valid email.');
  }
  if (!process.env.GHL_TOKEN || !process.env.GHL_LOCATION_ID) {
    console.error('Missing GHL_TOKEN or GHL_LOCATION_ID');
    return reply(500, false, 'not-configured');
  }

  const [firstName, ...rest] = name.split(/\s+/);
  const phoneRaw = clean(b.phone, 40);
  const phone = usPhone(phoneRaw);
  const business = clean(b.business, 150);

  const contact = { locationId: process.env.GHL_LOCATION_ID, firstName, lastName: rest.join(' '), email, source: 'Website quote form' };
  if (phone) contact.phone = phone;
  if (business) contact.companyName = business;

  const note = [
    'Quote request from fiscerra.com',
    `Business: ${business || '(not given)'}`,
    `Phone: ${phoneRaw || '(not given)'}`,
    `Annual revenue: ${clean(b.revenue)}`,
    `Current software: ${clean(b.software)}`,
    `Needs help with: ${clean(b.service)}`,
    '',
    clean(b.message, 4000) || '(no message)',
  ].join('\n');

  try {
    const up = await ghl('/contacts/upsert', contact);
    const id = up.contact && up.contact.id;
    if (!id) throw new Error('No contact id returned');
    await ghl(`/contacts/${id}/notes`, { body: note });
    await ghl(`/contacts/${id}/tags`, { tags: [TAG] }); // tag last, so the workflow sees the note
    return reply(200, true, 'Thanks!');
  } catch (err) {
    console.error(err);
    return reply(502, false, 'send-failed');
  }
};
