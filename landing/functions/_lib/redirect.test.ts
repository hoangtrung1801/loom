import { describe, expect, test } from 'bun:test';
import { buildLoomUrl, handleRedirect, parseDeepLink } from './redirect';

const req = (qs: string) => new Request(`https://x.test/o${qs}`);

describe('redirect', () => {
	test('valid ids build the loom url', () => {
		const l = parseDeepLink(new URL('https://x.test/o?objectId=a&spaceId=b'));
		expect(l && buildLoomUrl(l)).toBe('loom://object?objectId=a&spaceId=b');
	});
	test('rejects missing, bad charset and too long', () => {
		for (const qs of [ '', '?objectId=a', '?objectId=a&spaceId=', '?objectId=a%22%3E%3Cscript%3E&spaceId=b', '?objectId=a&spaceId=b c', `?objectId=${'a'.repeat(129)}&spaceId=b` ]) {
			expect(parseDeepLink(new URL(`https://x.test/o${qs}`))).toBeNull();
		};
	});
	test('invalid -> 400 page, no loom:// target', async () => {
		const res = handleRedirect(req('?objectId=%3Cb%3E&spaceId=b'));
		const html = await res.text();
		expect(res.status).toBe(400);
		expect(html).not.toContain('loom://');
		expect(html).not.toContain('<b>');
	});
	test('valid -> opening page', async () => {
		const html = await handleRedirect(req('?objectId=a.b-c_d&spaceId=b')).text();
		expect(html).toContain('Opening Loom...');
		expect(html).toContain('loom://object?objectId=a.b-c_d&amp;spaceId=b'.replace('&amp;', '&'));
	});
});
