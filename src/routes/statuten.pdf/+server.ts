import type { RequestHandler } from './$types';
import { error } from '@sveltejs/kit';

export const GET: RequestHandler = async ({ locals }) => {
	try {
		const statuten = await locals.pb.collection('statuten').getFirstListItem('');

		const pdfUrl = locals.pb.files.getUrl(statuten, statuten.pdf);
		const response = await fetch(pdfUrl);

		if (!response.ok) {
			throw error(500, 'Het statutenbestand kon niet worden opgehaald.');
		}

		return new Response(response.body, {
			headers: {
				'Content-Type': 'application/pdf',
				'Content-Disposition': 'inline; filename="statuten.pdf"',
				'Cache-Control': 'no-cache'
			}
		});
	} catch (err) {
		console.error('Fout bij ophalen statuten:', err);
		throw error(404, 'De statuten konden niet worden gevonden.');
	}
};