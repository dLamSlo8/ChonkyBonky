const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

async function redis(...command) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(command),
  });
  if (!res.ok) throw new Error(`Redis error ${res.status}`);
  return (await res.json()).result;
}

// Max 10 submissions per minute per IP
async function allowed(request) {
  const ip = (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  const key = `rl:${ip}`;
  await redis('SET', key, 0, 'EX', 60, 'NX');
  const count = await redis('INCR', key);
  return count <= 10;
}

const MAX_SCORE = 5000;

const ALLOWED_ORIGINS = ['https://chonkybonky.net'];

function originOk(request) {
  return ALLOWED_ORIGINS.includes(request.headers.get('origin'));
}

export async function GET() {
  const value = await redis('GET', 'totalScore');
  return Response.json({ value: Number(value ?? 0) });
}

export async function POST(request) {
  if (!originOk(request)) return new Response('Forbidden', { status: 403 });
  if (!(await allowed(request))) return new Response('Too many requests', { status: 429 });

  let score;
  try {
    ({ score } = await request.json());
  } catch {
    return new Response('Bad request', { status: 400 });
  }
  if (!Number.isInteger(score) || score < 0 || score > MAX_SCORE) {
    return new Response('Invalid score', { status: 400 });
  }

  const value = await redis('INCRBY', 'totalScore', score);
  return Response.json({ value });
}