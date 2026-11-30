import { handleRedirect } from './_lib/redirect';

export const onRequestGet = ({ request }: { request: Request }) => handleRedirect(request);
