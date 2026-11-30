import { describe, expect, test } from 'bun:test';
import { handleUpdate, parseFileName, pickTag, FeedDeps, FeedCache } from './updateFeed';

const memCache = (): FeedCache & { store: Map<string, Response> } => {
	const store = new Map<string, Response>();
	return {
		store,
		match: async k => store.get(k)?.clone(),
		put: async (k, r) => { store.set(k, r); },
	};
};

const releases = [
	{ tag_name: 'v0.7.0', draft: true },
	{ tag_name: 'v0.6.1', draft: false, prerelease: true },
	{ tag_name: 'v0.6.0', draft: false, prerelease: false },
];

const mkFetch = (log: string[], opts: { fail?: boolean } = {}) => (async (url: any) => {
	url = String(url);
	log.push(url);
	if (opts.fail) {
		throw new Error('down');
	};
	if (url.includes('api.github.com')) {
		return Response.json(releases);
	};
	return new Response(`version: 0.6.1 # ${url}`);
}) as typeof fetch;

const req = (path: string) => new Request(`https://getloom.pages.dev${path}`);

describe('pickTag', () => {
	test('first non-draft wins, pre-releases included', () => {
		expect(pickTag(releases)).toBe('v0.6.1');
	});
	test('bad input and unsafe tags give null', () => {
		expect(pickTag({})).toBeNull();
		expect(pickTag([ { tag_name: 'a/b', draft: false } ])).toBeNull();
	});
});

describe('parseFileName', () => {
	test('accepts expected files', () => {
		for (const n of [ 'latest.yml', 'latest-mac.yml', 'Loom-0.6.1-mac-arm64.dmg', 'Loom-0.6.1-linux-x86_64.AppImage', 'a.exe.blockmap' ]) {
			expect(parseFileName(`/update/${n}`)).toBe(n);
		};
	});
	test('rejects traversal, separators and odd extensions', () => {
		for (const p of [ '/update/../etc/passwd', '/update/%2e%2e%2fx.yml', '/update/a/b.yml', '/update/a%2Fb.yml', '/update/a%5Cb.yml', '/update/x.sh', '/update/', '/update/..yml', '/update/%zz.yml', '/other/latest.yml' ]) {
			expect(parseFileName(p)).toBeNull();
		};
	});
});

describe('handleUpdate', () => {
	test('binary 302s to the github release asset of the resolved tag', async () => {
		const res = await handleUpdate(req('/update/Loom-0.6.1-mac-arm64.dmg'), { fetch: mkFetch([]), cache: null, now: Date.now });
		expect(res.status).toBe(302);
		expect(res.headers.get('location')).toBe('https://github.com/hoangtrung1801/loom/releases/download/v0.6.1/Loom-0.6.1-mac-arm64.dmg');
	});

	test('manifest is fetched from the resolved tag and returned', async () => {
		const log: string[] = [];
		const res = await handleUpdate(req('/update/latest-mac.yml'), { fetch: mkFetch(log), cache: null, now: Date.now });
		expect(res.status).toBe(200);
		expect(log[1]).toBe('https://github.com/hoangtrung1801/loom/releases/download/v0.6.1/latest-mac.yml');
		expect(await res.text()).toContain('version: 0.6.1');
	});

	test('fresh cache avoids GitHub; stale cache is the fallback when GitHub fails', async () => {
		const cache = memCache();
		const log: string[] = [];
		let t = 1_000_000;
		const deps: FeedDeps = { fetch: mkFetch(log), cache, now: () => t };
		await handleUpdate(req('/update/latest.yml'), deps);
		const calls = log.length;

		await handleUpdate(req('/update/latest.yml'), deps);
		expect(log.length).toBe(calls);

		t += 10 * 60 * 1000;
		const res = await handleUpdate(req('/update/latest.yml'), { ...deps, fetch: mkFetch([], { fail: true }) });
		expect(res.status).toBe(200);
		expect(await res.text()).toContain('version: 0.6.1');
	});

	test('502 when GitHub fails and nothing is cached', async () => {
		const res = await handleUpdate(req('/update/latest.yml'), { fetch: mkFetch([], { fail: true }), cache: memCache(), now: Date.now });
		expect(res.status).toBe(502);
	});

	test('invalid names are 404 and never fetch', async () => {
		const log: string[] = [];
		const res = await handleUpdate(req('/update/..%2Fx.yml'), { fetch: mkFetch(log), cache: null, now: Date.now });
		expect(res.status).toBe(404);
		expect(log.length).toBe(0);
	});
});
