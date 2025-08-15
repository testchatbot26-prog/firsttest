// api/respondio.js
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  let payload = {};
  try {
    payload = req.body && typeof req.body === 'object' ? req.body : JSON.parse(req.body);
  } catch (_) {
    return res.status(400).json({ error: 'Invalid JSON body' });
  }

  const userMessage = (payload.message || '').toString().trim();
  if (!userMessage) {
    return res.status(400).json({ error: 'Missing "message" in body' });
  }

  // Call OpenAI Responses API (recommended modern endpoint)
  // Docs: https://platform.openai.com/docs/api-reference/responses
  const apiRes = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      input: `User said: "${userMessage}". Reply briefly and helpfully.`,
      temperature: 0.7
    })
  });

  if (!apiRes.ok) {
    const errText = await apiRes.text();
    return res.status(502).json({ error: 'OpenAI error', details: errText });
  }

  const data = await apiRes.json();
  const reply =
    data?.output?.[0]?.content?.[0]?.text ??
    data?.output_text ??
    'Sorry, I could not generate a reply.';

  return res.status(200).json({ reply });
}
