import { createServer } from 'node:http';

import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';

import { SYSTEM, userTurn } from './prompt.mjs';
import { OUTPUT, tidy, TurnRequest } from './schemas.mjs';

const PORT = Number(process.env.PORT ?? 8787);
// Which model to run is a cost/quality decision for the project owner. Measure feedback quality before going cheaper.
const MODEL = process.env.AI_MODEL ?? 'claude-opus-5-5';
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN ?? '*';
const MAX_BODY_BYTES = 10_000;

// Server-side fallback re-runs a declined request on another model. Haiku has no server-side fallback.
const USE_FALLBACK = !MODEL.includes('haiku');

const client = new Anthropic(); // reads ANTHROPIC_API_KEY (or an `ant auth login` profile)

// ---- Small in-memory rate limit: enough for testing, replace with a shared store before launch ----
const WINDOW_MS = 10 * 60_000;
const MAX_PER_WINDOW = 40;
const hits = new Map();

function allowed(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(ip, recent);
    return false;
  }
  recent.push(now);
  hits.set(ip, recent);
  return true;
}

async function readJson(req) {
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw Object.assign(new Error('Body too large'), { status: 413 });
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw Object.assign(new Error('Invalid JSON'), { status: 400 });
  }
}

async function runTurn(turn) {
  const response = await client.beta.messages.parse({
    model: MODEL,
    max_tokens: 16000,
    system: SYSTEM,
    cache_control: { type: 'ephemeral' },
    messages: [{ role: 'user', content: userTurn(turn) }],
    output_config: { effort: 'low', format: betaZodOutputFormat(OUTPUT[turn.kind]) },
    ...(USE_FALLBACK ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' } : {}),
  });

  const { input_tokens, output_tokens, cache_read_input_tokens } = response.usage;
  console.log(
    `[turn] kind=${turn.kind} model=${response.model} in=${input_tokens} cached=${cache_read_input_tokens ?? 0} out=${output_tokens} stop=${response.stop_reason}`,
  );

  if (response.stop_reason === 'refusal' || !response.parsed_output) {
    throw Object.assign(new Error(`No usable output (stop_reason=${response.stop_reason})`), { status: 502 });
  }
  return tidy(turn.kind, response.parsed_output, turn);
}

function send(res, status, body) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
  });
  res.end(status === 204 ? undefined : JSON.stringify(body));
}

const server = createServer(async (req, res) => {
  if (req.method === 'OPTIONS') return send(res, 204);
  if (req.method === 'GET' && req.url === '/health') return send(res, 200, { ok: true, model: MODEL });
  if (req.method !== 'POST' || req.url !== '/turn') return send(res, 404, { error: 'not_found' });

  const ip = req.socket.remoteAddress ?? 'unknown';
  if (!allowed(ip)) return send(res, 429, { error: 'rate_limited' });

  try {
    const parsed = TurnRequest.safeParse(await readJson(req));
    if (!parsed.success) return send(res, 400, { error: 'invalid_request' });
    return send(res, 200, await runTurn(parsed.data));
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) return send(res, 429, { error: 'rate_limited' });
    if (error instanceof Anthropic.AuthenticationError) {
      console.error('[turn] The API key is missing or invalid.');
      return send(res, 500, { error: 'server_misconfigured' });
    }
    if (error instanceof Anthropic.APIError) {
      console.error(`[turn] API error ${error.status}: ${error.message}`);
      return send(res, 502, { error: 'upstream_error' });
    }
    const status = error?.status ?? 500;
    console.error(`[turn] ${error?.message ?? error}`);
    return send(res, status, { error: status >= 500 ? 'server_error' : 'bad_request' });
  }
});

server.listen(PORT, () => console.log(`Nói Lên backend: http://localhost:${PORT} (model: ${MODEL})`));
