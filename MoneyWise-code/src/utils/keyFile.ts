// Loads the Money Coach credentials from apikey.env.txt at the project root.
//
// The file is imported as raw text (Vite `?raw`) and parsed into KEY=VALUE
// pairs. Blank lines and lines starting with `#` are ignored. A line with no
// `=` is treated as a bare API key. This file is the single source for the
// coach's key — there is no .env.

// eslint-disable-next-line import/no-unresolved
import raw from '../../apikey.env.txt?raw';

function parse(text: string): Record<string, string> {
  const map: Record<string, string> = {};
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (trimmed === '' || trimmed.startsWith('#')) continue;

    const eq = trimmed.indexOf('=');
    if (eq === -1) {
      // A bare line (no `=`) is taken as the API key if none is set yet.
      if (!map.API_KEY) map.API_KEY = trimmed;
      continue;
    }

    const key = trimmed.slice(0, eq).trim().toUpperCase().replace(/^VITE_/, '');
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (key) map[key] = value;
  }
  return map;
}

const FILE = parse(raw);

/** Read a value from apikey.env.txt. Accepts names with or without VITE_. */
export function keyFileValue(name: string): string {
  const key = name.toUpperCase().replace(/^VITE_/, '');
  return (FILE[key] ?? '').trim();
}
