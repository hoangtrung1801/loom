// Deep-link redirect: /o?objectId=<id>&spaceId=<id>  ->  loom://object?objectId=<id>&spaceId=<id>
// Only ids that match a strict charset are ever used; nothing else from the request reaches the output.

const ID_RE = /^[A-Za-z0-9._-]{1,128}$/;
const RELEASES = 'https://github.com/hoangtrung1801/loom/releases/latest';

export type DeepLink = { objectId: string; spaceId: string };

export const parseDeepLink = (url: URL): DeepLink | null => {
	const objectId = url.searchParams.get('objectId');
	const spaceId = url.searchParams.get('spaceId');

	if ((objectId === null) || (spaceId === null) || !ID_RE.test(objectId) || !ID_RE.test(spaceId)) {
		return null;
	};
	return { objectId, spaceId };
};

export const buildLoomUrl = (link: DeepLink): string => {
	return `loom://object?objectId=${encodeURIComponent(link.objectId)}&spaceId=${encodeURIComponent(link.spaceId)}`;
};

// Same palette and system fonts as the landing page (linen / indigo ink / madder thread).
const STYLE = `:root{--bg:#f4efe6;--card:#fbf8f2;--fg:#1c1a2b;--muted:#57536a;--line:#d9d0bf;--accent:#a83c27;--thread:rgba(58,63,158,.12);--focus:#343a96}
@media(prefers-color-scheme:dark){:root{--bg:#12121b;--card:#1c1c2a;--fg:#ece6da;--muted:#aaa4b8;--line:#2d2c3e;--accent:#f08b72;--thread:rgba(150,156,255,.1);--focus:#a3a8ff}}
*{box-sizing:border-box}
body{margin:0;font:16px/1.6 system-ui,-apple-system,"Segoe UI",sans-serif;color:var(--fg);min-height:100vh;display:flex;align-items:center;justify-content:center;text-align:center;padding:20px;background:repeating-linear-gradient(90deg,var(--thread) 0 3px,transparent 3px 22px),repeating-linear-gradient(0deg,var(--thread) 0 2px,transparent 2px 22px),var(--bg)}
main{background:var(--card);border:1px solid var(--line);border-radius:20px;padding:36px 28px;max-width:440px;width:100%}
h1{font:600 1.9rem/1.15 "Iowan Old Style",Palatino,Charter,Georgia,serif;letter-spacing:-.015em;margin:0 0 10px}
p{margin:8px 0;color:var(--muted)}a{color:inherit;text-underline-offset:3px}
:focus-visible{outline:2px solid var(--focus);outline-offset:3px;border-radius:6px}
.btn{display:inline-block;margin:18px 0 10px;padding:12px 24px;border-radius:999px;background:var(--fg);color:var(--bg);text-decoration:none;font-weight:600}
main::before{content:"";display:block;width:40px;height:3px;border-radius:2px;background:var(--accent);margin:0 auto 20px}`;

const page = (title: string, body: string, status: number, nonce?: string, head = ''): Response => {
	const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="color-scheme" content="light dark"><title>${title}</title>${head}<style>${STYLE}</style></head><body><main>${body}</main></body></html>`;
	const csp = `default-src 'none'; style-src 'unsafe-inline'; ${nonce ? `script-src 'nonce-${nonce}'; ` : ''}base-uri 'none'; form-action 'none'`;

	return new Response(html, {
		status,
		headers: {
			'content-type': 'text/html; charset=utf-8',
			'cache-control': 'no-store',
			'content-security-policy': csp,
			'referrer-policy': 'no-referrer',
			'x-content-type-options': 'nosniff',
		},
	});
};

export const handleRedirect = (request: Request): Response => {
	const link = parseDeepLink(new URL(request.url));

	if (!link) {
		return page('Invalid link', `<h1>This link can't be opened</h1><p>The object or space id is missing or malformed.</p><p><a href="/">Go to Loom</a></p>`, 400);
	};

	// The URL is built from validated characters only; JSON.stringify and the "<" escape are belt and braces.
	const target = buildLoomUrl(link);
	const nonce = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16))));
	const js = JSON.stringify(target).replace(/</g, '\\u003c');
	const body = `<h1>Opening Loom...</h1><p>If nothing happens, use the button below.</p><a class="btn" href="${target}">Open Loom</a><p>Don't have Loom? <a href="${RELEASES}">Download</a></p><script nonce="${nonce}">window.location.href=${js};</script>`;

	return page('Opening Loom', body, 200, nonce);
};
