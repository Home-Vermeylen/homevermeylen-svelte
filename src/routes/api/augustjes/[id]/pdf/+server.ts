import { error } from '@sveltejs/kit';

export async function GET({ locals, params, fetch }) {
	let augustje;

	try {
		augustje = await locals.pb.collection('augustjes').getOne(params.id);
	} catch {
		error(404, 'Augustje niet gevonden.');
	}

	if (!augustje.pdf) {
		error(404, 'Geen PDF beschikbaar voor dit Augustje.');
	}

	const pdfUrl = locals.pb.files.getUrl(augustje, augustje.pdf);
	const response = await fetch(pdfUrl);

	if (!response.ok || !response.body) {
		error(502, 'Het PDF-bestand kon niet worden opgehaald.');
	}

	return new Response(response.body, {
		headers: {
			'Content-Type': 'application/pdf',
			'Content-Disposition': 'inline',
			'Cache-Control': 'public, max-age=3600'
		}
	});
}