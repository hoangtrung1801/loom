import { handleUpdate } from '../_lib/updateFeed';

export const onRequestGet = ({ request }: { request: Request }) => {
	const cache = (globalThis as any).caches?.default || null;

	return handleUpdate(request, { fetch: (input, init) => fetch(input, init), cache, now: Date.now });
};
