import { StemgerechtigdeFunctiesSchema } from '$lib/schemas';
import { json } from '@sveltejs/kit';
import { actionResult, superValidate } from 'sveltekit-superforms';
import { zod4 } from 'sveltekit-superforms/adapters';
import type { RequestHandler } from './$types';

async function controleerKiescomite(locals: App.Locals): Promise<boolean> {
	const user = locals.pb.authStore.model;
	const praesidium = locals.praesidium;

	if (!user || !praesidium) return false;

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

export const GET: RequestHandler = async ({ locals, params }) => {
	if (!(await controleerKiescomite(locals))) {
		return json(
			{ error: 'Je hebt geen toegang tot deze verkiezing.' },
			{ status: 403 }
		);
	}

	try {
		const verkiezing = await locals.pb
			.collection('verkiezingen')
			.getOne(params.id);

		if (verkiezing.praesidium !== locals.praesidium?.id) {
			return json(
				{ error: 'Deze verkiezing hoort niet bij het actieve academiejaar.' },
				{ status: 403 }
			);
		}

		return json(verkiezing);
	} catch {
		return actionResult('error', undefined, { status: 404 });
	}
};

export const POST: RequestHandler = async (event) => {
	if (!(await controleerKiescomite(event.locals))) {
		return json(
			{ error: 'Je hebt geen toegang tot deze verkiezing.' },
			{ status: 403 }
		);
	}

	const origineleData = await event.request.clone().formData();
	const form = await superValidate(event, zod4(StemgerechtigdeFunctiesSchema));

	if (!form.valid) {
		return actionResult('failure', { form }, 400);
	}

	try {
		const verkiezing = await event.locals.pb
			.collection('verkiezingen')
			.getOne(event.params.id);

		if (verkiezing.praesidium !== event.locals.praesidium?.id) {
			return json(
				{ error: 'Deze verkiezing hoort niet bij het actieve academiejaar.' },
				{ status: 403 }
			);
		}

		await event.locals.pb.collection('verkiezingen').update(event.params.id, {
			...verkiezing,
			naam: origineleData.has('naam')
				? origineleData.get('naam')
				: verkiezing.naam,
			actief: origineleData.has('naam')
				? ['on', 'true', '1'].includes(String(origineleData.get('actief')))
				: verkiezing.actief,
			stemgerechtigde_functies: form.data.geselecteerde_functies
		});
	} catch (err) {
		console.error('Fout bij aanpassen verkiezing:', err);
		return actionResult('error', { form }, 500);
	}

	return actionResult('success', { form }, 200);
};

export const PATCH: RequestHandler = async ({ request, locals, params }) => {
	if (!(await controleerKiescomite(locals))) {
		return json(
			{ error: 'Je hebt geen toegang tot deze verkiezing.' },
			{ status: 403 }
		);
	}

	let data: { actief?: unknown };

	try {
		data = await request.json();
	} catch {
		return json({ error: 'Ongeldige aanvraag.' }, { status: 400 });
	}

	if (typeof data.actief !== 'boolean') {
		return json(
			{ error: 'De status moet een geldige boolean zijn.' },
			{ status: 400 }
		);
	}

	try {
		const verkiezing = await locals.pb
			.collection('verkiezingen')
			.getOne(params.id);

		if (verkiezing.praesidium !== locals.praesidium?.id) {
			return json(
				{ error: 'Deze verkiezing hoort niet bij het actieve academiejaar.' },
				{ status: 403 }
			);
		}

		const bijgewerkteVerkiezing = await locals.pb
			.collection('verkiezingen')
			.update(params.id, {
				actief: data.actief
			});

		return json({
			success: true,
			actief: bijgewerkteVerkiezing.actief
		});
	} catch (err) {
		console.error('Fout bij aanpassen status verkiezing:', err);

		return json(
			{ error: 'De status van de verkiezing kon niet worden aangepast.' },
			{ status: 500 }
		);
	}
};