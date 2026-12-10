import type { APIRoute } from 'astro';
import publicKey from '../../key/public_key.pem?raw';

export const GET: APIRoute = () => {
	return new Response(publicKey, {
		headers: {
			'Content-Type': 'application/x-pem-file; charset=utf-8',
			'Content-Disposition': 'attachment; filename="public_key.pem"',
		},
	});
};
