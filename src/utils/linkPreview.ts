export interface LinkPreview {
  title?: string;
  description?: string;
  image?: string;
}

// Algunos sitios (p. ej. Instagram) solo publican sus metadatos de vista previa a los rastreadores de enlaces.
const BROWSER_UA = 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Mobile Safari/537.36';
const CRAWLER_UA = 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)';
const MAX_HTML = 300_000; // los metadatos están en el <head>: no hace falta leer toda la página
const TIMEOUT_MS = 8000;

const NAMED: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

export function decodeEntities(text: string): string {
  return text.replace(/&(?:#x([0-9a-f]+)|#(\d+)|([a-z]+));/gi, (match, hex, dec, name) => {
    if (hex) return String.fromCodePoint(parseInt(hex, 16));
    if (dec) return String.fromCodePoint(parseInt(dec, 10));
    return NAMED[name.toLowerCase()] ?? match;
  });
}

/** Lee un atributo de una etiqueta <meta>, sin importar el orden ni las comillas usadas. */
const attr = (tag: string, name: string) =>
  tag.match(new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i'))?.slice(1).find((v) => v !== undefined);

function resolveUrl(value: string, base: string): string | undefined {
  const v = decodeEntities(value.trim());
  if (/^https?:\/\//i.test(v)) return v;
  if (v.startsWith('//')) return `https:${v}`;
  const origin = base.match(/^https?:\/\/[^/?#]+/i)?.[0];
  if (!origin) return undefined;
  return v.startsWith('/') ? origin + v : undefined;
}

/** Extrae título, descripción e imagen de los metadatos Open Graph / Twitter del HTML de una página. */
export function parseLinkPreview(html: string, pageUrl: string): LinkPreview {
  const meta: Record<string, string> = {};
  for (const tag of html.slice(0, MAX_HTML).match(/<meta\b[^>]*>/gi) ?? []) {
    const key = (attr(tag, 'property') ?? attr(tag, 'name'))?.toLowerCase();
    const content = attr(tag, 'content');
    if (key && content && !(key in meta)) meta[key] = content;
  }
  const pageTitle = html.slice(0, MAX_HTML).match(/<title[^>]*>([^<]*)<\/title>/i)?.[1];
  const title = meta['og:title'] ?? meta['twitter:title'] ?? pageTitle;
  const description = meta['og:description'] ?? meta['twitter:description'] ?? meta['description'];
  const image = meta['og:image'] ?? meta['og:image:url'] ?? meta['twitter:image'];
  return {
    title: title ? decodeEntities(title).trim() : undefined,
    description: description ? decodeEntities(description).trim() : undefined,
    image: image ? resolveUrl(image, pageUrl) : undefined,
  };
}

async function fetchHtml(url: string, userAgent: string): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { headers: { 'User-Agent': userAgent, Accept: 'text/html' }, signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

const cache = new Map<string, Promise<LinkPreview>>();

/** Vista previa de un enlace. Se cachea por sesión: las imágenes de algunos sitios caducan, no se guardan. */
export function fetchLinkPreview(url: string): Promise<LinkPreview> {
  const hit = cache.get(url);
  if (hit) return hit;
  const request = (async () => {
    let preview: LinkPreview = {};
    for (const ua of [BROWSER_UA, CRAWLER_UA]) {
      try {
        preview = parseLinkPreview(await fetchHtml(url, ua), url);
      } catch {
        continue;
      }
      if (preview.image) break;
    }
    return preview;
  })();
  cache.set(url, request);
  // Un fallo no se cachea: se reintenta la próxima vez que se muestre la tarjeta.
  request.then((p) => { if (!p.image && !p.title) cache.delete(url); });
  return request;
}
