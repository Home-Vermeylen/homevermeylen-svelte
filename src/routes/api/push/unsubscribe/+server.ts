import { json } from '@sveltejs/kit';
import { maakPocketBaseAdmin } from '$lib/server/pocketbase-admin';

export async function POST({ request }) {
	try {
		const data = await request.json();
		const endpoint = data.endpoint;

		if (
			typeof endpoint !== 'string' ||
			!endpoint.startsWith('https://')
		) {
			return json(
				{ error: 'Ongeldig pushendpoint.' },
				{ status: 400 }
			);
		}

		const pb = await maakPocketBaseAdmin();

		const filter = pb.filter(
			'endpoint = {:endpoint}',
			{ endpoint }
		);

		try {
			const abonnement = await pb
				.collection('push_abonnementen')
				.getFirstListItem(filter);

			await pb
				.collection('push_abonnementen')
				.delete(abonnement.id);
		} catch (err: any) {
			if (err?.status !== 404) {
				throw err;
			}
		}

		return json({ success: true });
	} catch (err) {
		console.error('Fout bij verwijderen pushabonnement:', err);

		return json(
			{ error: 'Het pushabonnement kon niet worden verwijderd.' },
			{ status: 500 }
		);
	}
}