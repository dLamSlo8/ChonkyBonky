const url = process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN;

const ALLOWED_ORIGINS = ['https://chonkybonky.net'];
const MAX_SCORE = 5000; // highest score one game can produce

async function redis(...command) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(command),
  });
  if (!res.ok) throw new Error(`Redis error ${res.status}`);
  return (await res.json()).result;
}

export default async (req, context) => {
  if (req.method === 'GET') {
    const value = await redis('GET', 'totalScore');
    return Response.json({ value: Number(value ?? 0) });
  }

  if (req.method === 'POST') {
    if (!ALLOWED_ORIGINS.includes(req.headers.get('origin')))
      return new Response('Forbidden', { status: 403 });

    // Max 10 submissions per minute per IP
    const rlKey = `rl:${context.ip || 'unknown'}`;
    await redis('SET', rlKey, 0, 'EX', 60, 'NX');
    if ((await redis('INCR', rlKey)) > 10)
      return new Response('Too many requests', { status: 429 });

    let score;
    try { ({ score } = await req.json()); }
    catch { return new Response('Bad request', { status: 400 }); }

    if (!Number.isInteger(score) || score < 0 || score > MAX_SCORE)
      return new Response('Invalid score', { status: 400 });

    const value = await redis('INCRBY', 'totalScore', score);
    return Response.json({ value });
  }

  return new Response('Method not allowed', { status: 405 });
};

export const config = { path: '/api/value' };