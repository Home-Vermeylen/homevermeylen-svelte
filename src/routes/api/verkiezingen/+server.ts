import { VerkiezingenSchema } from '$lib/schemas';
import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { actionResult, superValidate } from 'sveltekit-superforms';
import { zod4 } from 'sveltekit-superforms/adapters';

async function controleerKiescomite(locals: App.Locals): Promise<boolean> {
	const user = locals.pb.authStore.model;
	const praesidium = locals.praesidium;

	if (!user || !praesidium) {
		return false;
	}

	try {
		const praesidiumLid = await locals.pb
			.collection('praesidium_leden')
			.getFirstListItem(
				`functie = "${user.id}" && praesidium = "${praesidium.id}"`
			);

		const lidMetKiescomite = praesidiumLid as typeof praesidiumLid & {
			kiescomite?: boolean;
		};

		return lidMetKiescomite.kiescomite === true;
	} catch {
		return false;
	}
}

export const GET: RequestHandler = async ({ locals }) => {
	if (!(await controleerKiescomite(locals))) {
		return json(
			{ error: 'Je hebt geen toegang tot de verkiezingen.' },
			{ status: 403 }
		);
	}

	try {
		const praesidium = locals.praesidium;

		if (!praesidium) {
			return json({ error: 'Geen actief academiejaar gevonden.' }, { status: 404 });
		}

		const verkiezingen = await locals.pb.collection('verkiezingen').getFullList({
			filter: `praesidium = "${praesidium.id}"`,
			sort: '-created'
		});

		return json(
			verkiezingen.map((r) => ({
				...r,
				created: new Date(r.created)
			}))
		);
	} catch (err) {
		console.error('Fout bij ophalen verkiezingen:', err);

		return json(
			{ error: 'Verkiezingen ophalen mislukt.' },
			{ status: 500 }
		);
	}
};

export const POST: RequestHandler = async ({ request, locals }) => {
	if (!(await controleerKiescomite(locals))) {
		return json(
			{ error: 'Je hebt geen toegang tot de verkiezingen.' },
			{ status: 403 }
		);
	}

	const origineleData = await request.clone().formData();
	const form = await superValidate(request, zod4(VerkiezingenSchema));

	if (!form.valid) {
		return actionResult('failure', { form }, 400);
	}

	try {
		const praesidium = locals.praesidium;

		if (!praesidium) {
			return actionResult('error', { form }, 404);
		}

		await locals.pb.collection('verkiezingen').create({
			naam: origineleData.get('naam'),
			stemgerechtigde_functies: [],
			toegangscodes: [],
			stemmingen: [],
			praesidium: praesidium.id,
			actief: false
		});
	} catch (err) {
		console.error('Fout bij aanmaken verkiezing:', err);
		return actionResult('error', { form }, 500);
	}

	return actionResult('success', { form }, 200);
};