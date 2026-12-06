import { json } from '@sveltejs/kit';
import { maakPocketBaseAdmin } from '$lib/server/pocketbase-admin';

export async function POST({ request }) {
	try {
		const data = await request.json();

		const endpoint = data.subscription?.endpoint;
		const p256dh = data.subscription?.keys?.p256dh;
		const auth = data.subscription?.keys?.auth;

		if (
			typeof endpoint !== 'string' ||
			!endpoint.startsWith('https://') ||
			typeof p256dh !== 'string' ||
			typeof auth !== 'string'
		) {
			return json(
				{ error: 'Ongeldig pushabonnement.' },
				{ status: 400 }
			);
		}

		const pb = await maakPocketBaseAdmin();

		const abonnement = {
			endpoint,
			p256dh,
			auth,
			activiteiten: data.activiteiten !== false,
			augustjes: data.augustjes !== false
		};

		const filter = pb.filter(
			'endpoint = {:endpoint}',
			{ endpoint }
		);

		try {
			const bestaand = await pb
				.collection('push_abonnementen')
				.getFirstListItem(filter);

			await pb
				.collection('push_abonnementen')
				.update(bestaand.id, abonnement);
		} catch (err: any) {
			if (err?.status !== 404) {
				throw err;
			}

			await pb
				.collection('push_abonnementen')
				.create(abonnement);
		}

		return json({ success: true });
	} catch (err) {
		console.error('Fout bij registreren pushabonnement:', err);

		return json(
			{ error: 'Het pushabonnement kon niet worden opgeslagen.' },
			{ status: 500 }
		);
	}
}