# MoneyWise

A browser-based personal finance tracker for students. All data stays in your
browser's `localStorage` — nothing is sent to a server (except the optional AI
coach calls described below, which use your own API key).

## Run it

```bash
npm install
npm run dev
```

The dev server starts on **http://localhost:8000**.

## Money Coach — AI providers

The Money Coach tracks your spending and suggests ways to reduce it. It works
offline with built-in, rule-based tips. For AI-written suggestions it can use
any of these providers:

| Provider | Endpoint (default) | Example model |
| --- | --- | --- |
| Claude (Anthropic) | `https://api.anthropic.com/v1/messages` | `claude-sonnet-5-5` |
| OpenAI | `https://api.openai.com/v1/chat/completions` | `gpt-4o-mini` |
| Google Gemini | `https://generativelanguage.googleapis.com/v1beta/models` | `gemini-1.5-flash` |
| NVIDIA NIM | `https://integrate.api.nvidia.com/v1/chat/completions` | `nvidia/nemotron-3.5-bolt-e4b` |
| Custom | *(you provide the endpoint + format)* | *(any)* |

Configure it in [`apikey.env.txt`](apikey.env.txt) in the project root. The
simplest form is just the key on its own line — the provider is detected from
the key's prefix (e.g. `nvapi-` → NVIDIA, `sk-ant-` → Anthropic, `sk-` →
OpenAI, `AIza` → Gemini):

```
nvapi-xxxxxxxx
```

Or be explicit:

```
PROVIDER=openai
API_KEY=sk-...
```

- `PROVIDER` — one of `anthropic | openai | gemini | nvidia | custom`
  (optional; inferred from the key when omitted)
- `API_KEY` — your key
- Optional: `MODEL`, `API_URL`; for `PROVIDER=custom` also `API_FORMAT`
  (`anthropic | openai | gemini`)

The default endpoint and model for the provider (see the table above) are used
unless you override them. Save the file and reload the app (restart
`npm run dev` if the change isn't picked up).

### Notes

- MoneyWise is a client-side app, so any key is sent from the browser. Use
  spend-capped keys and never commit `apikey.env.txt` (it is in `.gitignore`).
- Only aggregate spending figures and category totals are sent — never your name
  or individual notes.
- Most providers block direct browser calls (CORS), so the dev server proxies
  them under `/proxy/<provider>/…` (see `vite.config.ts`); requests go
  same-origin and reach the provider server-side. A production build would need
  its own proxy/backend for the same reason.
