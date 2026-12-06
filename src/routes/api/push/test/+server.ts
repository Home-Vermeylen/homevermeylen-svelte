import { json } from '@sveltejs/kit';
import { maakPocketBaseAdmin } from '$lib/server/pocketbase-admin';
import { verstuurPushmelding } from '$lib/server/push';

export async function POST({ request, url }) {
	try {
		// Alleen aanvragen vanuit onze eigen website toelaten.
		if (request.headers.get('origin') !== url.origin) {
			return json({ error: 'Ongeldige aanvraag.' }, { status: 403 });
		}

		const data = await request.json();
		const endpoint = data.endpoint;

		if (typeof endpoint !== 'string' || !endpoint.startsWith('https://')) {
			return json({ error: 'Ongeldig pushendpoint.' }, { status: 400 });
		}

		const pb = await maakPocketBaseAdmin();

		const filter = pb.filter(
			'endpoint = {:endpoint}',
			{ endpoint }
		);

		const abonnement = await pb
			.collection('push_abonnementen')
			.getFirstListItem(filter);

		await verstuurPushmelding(
			{
				endpoint: abonnement.endpoint,
				keys: {
					p256dh: abonnement.p256dh,
					auth: abonnement.auth
				}
			},
			{
				title: 'Home Vermeylen',
				body: 'Testmelding! Je pushmeldingen werken correct. 🎉',
				url: '/'
			}
		);

		return json({ success: true });
	} catch (error) {
		console.error('Fout bij versturen testmelding:', error);

		return json(
			{ error: 'De testmelding kon niet worden verstuurd.' },
			{ status: 500 }
		);
	}
}