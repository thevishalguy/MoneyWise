// Turns a spending summary into concrete money-saving tips using any supported
// AI provider. Only aggregate figures are sent — never the user's name, email
// or individual transaction notes.

import type { FinanceStats } from '../types';
import type { ApiFormat, ProviderId } from './coachConfig';
import { formatINR } from './format';

export interface AiTip {
  title: string;
  message: string;
}

interface RequestParams {
  format: ApiFormat;
  provider: ProviderId;
  apiKey: string;
  model: string;
  apiUrl: string;
  stats: FinanceStats;
  signal?: AbortSignal;
}

const SYSTEM_PROMPT = [
  'You are MoneyWise, a warm, practical money coach for a student in India.',
  'All amounts are in Indian Rupees (₹).',
  'Analyse the spending summary and suggest specific, realistic ways to cut spending.',
  'Be encouraging, never preachy. Prefer concrete actions with a rough ₹ impact.',
  'Respond with ONLY a JSON array of 3 to 5 objects, each shaped',
  '{"title": "<short label, 2-4 words>", "message": "<one or two sentences>"}.',
  'Do not include any text, code fences or explanation outside the JSON array.',
].join(' ');

const MAX_TOKENS = 1500;

function buildSummary(stats: FinanceStats): string {
  const lines: string[] = [];
  lines.push(`Total received: ${formatINR(stats.totalIn)}`);
  lines.push(`Total spent: ${formatINR(stats.totalOut)}`);
  lines.push(`Current balance: ${formatINR(stats.currentBalance)}`);
  lines.push(`No-spend streak: ${stats.noSpendStreak} day(s)`);

  if (stats.budget.configured) {
    lines.push(
      `Monthly budget: ${formatINR(stats.budget.monthlyLimit)}; spent this month ${formatINR(
        stats.budget.spentThisMonth,
      )} (${Math.round(stats.budget.percent)}% of limit).`,
    );
  }
  if (stats.goal.configured) {
    lines.push(
      `Savings goal: ${formatINR(stats.goal.targetAmount)}; ${Math.round(
        stats.goal.percent,
      )}% reached, ${formatINR(stats.goal.remaining)} to go.`,
    );
  }

  if (stats.categoryBreakdown.length > 0) {
    lines.push('Spending by category:');
    for (const slice of stats.categoryBreakdown) {
      lines.push(`- ${slice.category}: ${formatINR(slice.total)} (${Math.round(slice.percent)}%)`);
    }
  } else {
    lines.push('No spending has been logged yet.');
  }

  return lines.join('\n');
}

function userPrompt(stats: FinanceStats): string {
  return `Here is my spending summary:\n\n${buildSummary(stats)}\n\nSuggest ways I can cut my spending.`;
}

// ---- request building, per provider format ----

interface PreparedRequest {
  url: string;
  headers: Record<string, string>;
  body: string;
}

function prepareRequest(params: RequestParams): PreparedRequest {
  const { format, provider, apiKey, model, apiUrl } = params;
  const user = userPrompt(params.stats);

  if (format === 'anthropic') {
    return {
      url: apiUrl,
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        // Required for direct browser-to-Anthropic calls.
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model,
        max_tokens: MAX_TOKENS,
        system: SYSTEM_PROMPT,
        messages: [{ role: 'user', content: user }],
      }),
    };
  }

  if (format === 'gemini') {
    return {
      url: geminiUrl(apiUrl, model),
      headers: {
        'content-type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ role: 'user', parts: [{ text: user }] }],
        generationConfig: { maxOutputTokens: MAX_TOKENS },
      }),
    };
  }

  // openai (and OpenAI-compatible providers such as NVIDIA)
  const body: Record<string, unknown> = {
    model,
    max_tokens: MAX_TOKENS,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: user },
    ],
  };
  // NVIDIA's Nemotron models are reasoning models: left on, they spend the whole
  // token budget "thinking" and never emit the answer. Turning thinking off makes
  // them return the JSON tips directly. This field is NVIDIA-specific, so it is
  // only sent for that provider.
  if (provider === 'nvidia') {
    body.chat_template_kwargs = { thinking: false };
  }

  return {
    url: apiUrl,
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  };
}

function geminiUrl(base: string, model: string): string {
  if (base.includes('{model}')) return base.replace('{model}', model);
  if (base.includes(':generateContent')) return base;
  return `${base.replace(/\/+$/, '')}/${model}:generateContent`;
}

// ---- response parsing, per provider format ----

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function extractAnthropic(data: unknown): string {
  if (!isObject(data) || !Array.isArray(data.content)) return '';
  let out = '';
  for (const block of data.content) {
    if (isObject(block) && block.type === 'text' && typeof block.text === 'string') {
      out += block.text;
    }
  }
  return out;
}

function extractOpenAI(data: unknown): string {
  if (!isObject(data) || !Array.isArray(data.choices)) return '';
  const first = data.choices[0];
  if (!isObject(first) || !isObject(first.message)) return '';
  const content = first.message.content;
  if (typeof content === 'string' && content.trim() !== '') return content;
  // Some models (reasoning models) leave content empty and put text here.
  if (typeof first.message.reasoning_content === 'string') return first.message.reasoning_content;
  if (typeof content === 'string') return content;
  // Some gateways return content as an array of parts.
  if (Array.isArray(content)) {
    let out = '';
    for (const part of content) {
      if (isObject(part) && typeof part.text === 'string') out += part.text;
      else if (typeof part === 'string') out += part;
    }
    return out;
  }
  return '';
}

function extractGemini(data: unknown): string {
  if (!isObject(data) || !Array.isArray(data.candidates)) return '';
  const first = data.candidates[0];
  if (!isObject(first) || !isObject(first.content) || !Array.isArray(first.content.parts)) {
    return '';
  }
  let out = '';
  for (const part of first.content.parts) {
    if (isObject(part) && typeof part.text === 'string') out += part.text;
  }
  return out;
}

function extractText(format: ApiFormat, data: unknown): string {
  if (format === 'anthropic') return extractAnthropic(data);
  if (format === 'gemini') return extractGemini(data);
  return extractOpenAI(data);
}

function toTip(item: unknown): AiTip | null {
  if (!isObject(item)) return null;
  const message = item.message;
  if (typeof message !== 'string' || message.trim() === '') return null;
  const rawTitle = item.title;
  const title = typeof rawTitle === 'string' && rawTitle.trim() ? rawTitle.trim() : 'Tip';
  return { title, message: message.trim() };
}

function parseTips(text: string): AiTip[] {
  const match = text.match(/\[[\s\S]*\]/);
  const candidate = match ? match[0] : text;
  try {
    const parsed: unknown = JSON.parse(candidate);
    if (Array.isArray(parsed)) {
      const tips = parsed.map(toTip).filter((t): t is AiTip => t !== null);
      if (tips.length > 0) return tips;
    }
  } catch {
    /* not JSON — fall through to the plain-text fallback */
  }

  // Fallback: split the reply into lines so the user still gets something.
  const lines = text
    .split('\n')
    .map((line) => line.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, '').trim())
    .filter((line) => line.length > 0);
  if (lines.length > 0) {
    return lines.slice(0, 5).map((line) => ({ title: 'Tip', message: line }));
  }
  return [{ title: 'Coach', message: text.trim() || 'No suggestions returned.' }];
}

function trimError(text: string): string {
  const clean = text.trim();
  if (clean.length <= 200) return clean;
  return `${clean.slice(0, 200)}…`;
}

export async function requestCoachAdvice(params: RequestParams): Promise<AiTip[]> {
  const prepared = prepareRequest(params);

  let response: Response;
  try {
    response = await fetch(prepared.url, {
      method: 'POST',
      headers: prepared.headers,
      body: prepared.body,
      ...(params.signal ? { signal: params.signal } : {}),
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err;
    throw new Error(
      'Could not reach the endpoint. This is often a network or CORS issue — some providers block ' +
        'direct browser calls, so you may need to point the endpoint at your own proxy.',
    );
  }

  if (!response.ok) {
    let detail = '';
    try {
      detail = await response.text();
    } catch {
      /* ignore */
    }
    if (response.status === 401 || response.status === 403) {
      throw new Error('The API key was rejected. Check that it is valid and active for this provider.');
    }
    throw new Error(
      `Coach request failed (HTTP ${response.status}).${detail ? ` ${trimError(detail)}` : ''}`,
    );
  }

  const data: unknown = await response.json();
  return parseTips(extractText(params.format, data));
}
