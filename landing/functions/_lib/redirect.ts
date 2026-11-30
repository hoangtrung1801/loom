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

const STYLE = `body{margin:0;font:16px/1.6 system-ui,sans-serif;background:#fff;color:#1f1f1d;min-height:100vh;display:flex;align-items:center;justify-content:center;text-align:center;padding:20px;box-sizing:border-box}
@media(prefers-color-scheme:dark){body{background:#151514;color:#ececE6}a{color:inherit}}
h1{font-size:1.6rem;margin:0 0 8px}p{margin:8px 0;color:#77776f}
.btn{display:inline-block;margin:16px 0 8px;padding:10px 20px;border-radius:8px;background:#1f1f1d;color:#fff;text-decoration:none;font-weight:600}
@media(prefers-color-scheme:dark){.btn{background:#ececE6;color:#151514}}`;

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
