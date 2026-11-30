// Auto-update feed for electron-updater's `generic` provider, served at /update/<file>.
// The installers are too big for Pages (25 MB per file), so only the small latest*.yml manifests are proxied;
// every other file is a 302 to the GitHub release asset of the newest non-draft release (pre-releases included).

export const REPO = 'hoangtrung1801/loom';
export const RELEASES_API = `https://api.github.com/repos/${REPO}/releases?per_page=30`;
export const DOWNLOAD_BASE = `https://github.com/${REPO}/releases/download`;
export const FRESH_SECONDS = 300;

const MANIFEST_RE = /^(latest|alpha|beta)(-mac|-linux|-linux-arm64)?\.yml$/;
const NAME_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,199}$/;
const EXTENSIONS = [ '.yml', '.blockmap', '.dmg', '.zip', '.exe', '.appimage', '.deb', '.rpm', '.snap', '.tar.gz' ];
const TAG_RE = /^[A-Za-z0-9._-]{1,100}$/;

export type FeedCache = {
	match: (key: string) => Promise<Response | undefined>;
	put: (key: string, res: Response) => Promise<void>;
};

export type FeedDeps = {
	fetch: (input: string, init?: RequestInit) => Promise<Response>;
	cache: FeedCache | null;
	now: () => number;
};

// Returns the file name when it is a single, plain, allowlisted name; null for anything else.
export const parseFileName = (pathname: string): string | null => {
	const prefix = '/update/';
	if (!pathname.startsWith(prefix)) {
		return null;
	};

	let name = pathname.slice(prefix.length);
	try {
		name = decodeURIComponent(name);
	} catch {
		return null;
	};

	if (!NAME_RE.test(name) || name.includes('..')) {
		return null;
	};

	const lower = name.toLowerCase();
	return EXTENSIONS.some(ext => lower.endsWith(ext)) ? name : null;
};

export const isManifest = (name: string): boolean => MANIFEST_RE.test(name);

// First non-draft release, in the order GitHub returns them (newest first), pre-releases included.
export const pickTag = (releases: unknown): string | null => {
	if (!Array.isArray(releases)) {
		return null;
	};

	for (const r of releases) {
		if (r && !r.draft && (typeof r.tag_name == 'string') && TAG_RE.test(r.tag_name)) {
			return r.tag_name;
		};
	};
	return null;
};

export const downloadUrl = (tag: string, name: string): string => {
	return `${DOWNLOAD_BASE}/${encodeURIComponent(tag)}/${encodeURIComponent(name)}`;
};

const cacheKey = (key: string) => `https://cache.invalid/update/${key}`;

// Reads a cached body: fresh = younger than FRESH_SECONDS, otherwise only usable as a fallback.
const readCache = async (deps: FeedDeps, key: string): Promise<{ body: string; fresh: boolean } | null> => {
	if (!deps.cache) {
		return null;
	};

	try {
		const res = await deps.cache.match(cacheKey(key));
		if (!res) {
			return null;
		};

		const at = Number(res.headers.get('x-cached-at') || 0);
		return { body: await res.text(), fresh: ((deps.now() - at) / 1000) < FRESH_SECONDS };
	} catch {
		return null;
	};
};

const writeCache = async (deps: FeedDeps, key: string, body: string): Promise<void> => {
	if (!deps.cache) {
		return;
	};

	try {
		await deps.cache.put(cacheKey(key), new Response(body, {
			headers: { 'x-cached-at': String(deps.now()), 'cache-control': 'max-age=86400' },
		}));
	} catch {
		// caching is best effort
	};
};

// Newest release tag, cached about 5 minutes; a stale copy is served when GitHub fails.
export const resolveTag = async (deps: FeedDeps): Promise<string | null> => {
	const cached = await readCache(deps, '__tag');
	if (cached?.fresh) {
		return cached.body;
	};

	try {
		const res = await deps.fetch(RELEASES_API, {
			headers: { accept: 'application/vnd.github+json', 'user-agent': 'loom-update-feed' },
		});
		if (res.ok) {
			const tag = pickTag(await res.json());
			if (tag) {
				await writeCache(deps, '__tag', tag);
				return tag;
			};
		};
	} catch {
		// fall through to stale copy
	};
	return cached ? cached.body : null;
};

const text = (status: number, body: string) => new Response(body, { status, headers: { 'content-type': 'text/plain; charset=utf-8' } });

export const handleUpdate = async (request: Request, deps: FeedDeps): Promise<Response> => {
	const name = parseFileName(new URL(request.url).pathname);
	if (!name) {
		return text(404, 'Not found');
	};

	if (isManifest(name)) {
		const cached = await readCache(deps, name);
		if (cached?.fresh) {
			return manifest(cached.body);
		};

		const tag = await resolveTag(deps);
		if (tag) {
			try {
				const res = await deps.fetch(downloadUrl(tag, name), { headers: { 'user-agent': 'loom-update-feed' } });
				if (res.ok) {
					const body = await res.text();
					await writeCache(deps, name, body);
					return manifest(body);
				};
				if ((res.status == 404) && !cached) {
					return text(404, 'Not found');
				};
			} catch {
				// fall through to stale copy
			};
		};
		return cached ? manifest(cached.body) : text(502, 'Update feed unavailable');
	};

	const tag = await resolveTag(deps);
	if (!tag) {
		return text(502, 'Update feed unavailable');
	};

	return new Response(null, {
		status: 302,
		headers: { location: downloadUrl(tag, name), 'cache-control': `public, max-age=${FRESH_SECONDS}` },
	});
};

const manifest = (body: string) => new Response(body, {
	headers: { 'content-type': 'text/yaml; charset=utf-8', 'cache-control': `public, max-age=${FRESH_SECONDS}` },
});
