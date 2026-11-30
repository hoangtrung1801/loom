/**
 * Update feed: a Cloudflare Pages Function (landing/functions/update) that serves latest*.yml of the newest
 * GitHub release (pre-releases included) and 302s installers to the GitHub release assets.
 */
export const UPDATE_FEED_URL = 'https://getloom.pages.dev/update/';

/**
 * Maps Loom's channel setting to what electron-updater needs. The generic provider reads
 * `<channel>.yml` (plus the -mac / -linux suffix) from the feed; the default channel is null, which
 * electron-updater turns into "latest". alpha and beta keep their names.
 */
export const updaterChannel = (channel: string): string | null => {
	const value = String(channel || '').trim();
	return (!value || (value === 'latest')) ? null : value;
};
