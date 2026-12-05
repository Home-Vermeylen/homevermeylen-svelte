import { error, fail } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types';
import { message, superValidate } from 'sveltekit-superforms';
import { zod4 } from 'sveltekit-superforms/adapters';
import {
	VertrouwenscontactSchema,
	VerwijderVertrouwenscontactSchema
} from '$lib/schemas';

const toegestaneFuncties = ['Praeses', 'Vice-Praeses', 'Penning', 'ICT'];

const heeftToegang = (locals: App.Locals) => {
	const gebruikersnaam = locals.pb.authStore.model?.username;

	return (
		locals.pb.authStore.isValid &&
		!!gebruikersnaam &&
		toegestaneFuncties.includes(gebruikersnaam)
	);
};

export const load: PageServerLoad = async ({ locals }) => {
	if (!heeftToegang(locals)) {
		throw error(403, 'Je hebt geen toegang tot deze pagina.');
	}

	if (!locals.praesidium?.id) {
		throw error(500, 'Er is geen actief academiejaar gevonden.');
	}

	const vertrouwensleden = await locals.pb
		.collection('vertrouwenscontacten')
		.getFullList({
			filter: `praesidium = '${locals.praesidium.id}'`,
			sort: 'volgorde,voornaam'
		});

	return {
	breadcrumb: {
		label: 'Vertrouwenscontacten'
	},
	vertrouwensleden: vertrouwensleden.map((lid) => ({
		id: lid.id,
		voornaam: lid.voornaam,
		familienaam: lid.familienaam,
		email: lid.email,
		kamernummer: lid.kamernummer,
		avatar: lid.avatar ? locals.pb.files.getUrl(lid, lid.avatar) : null,
		volgorde: lid.volgorde
	})),
	form: await superValidate(zod4(VertrouwenscontactSchema))
};
};

export const actions: Actions = {
	opslaan_vertrouwenscontact: async ({ request, locals }) => {
		const form = await superValidate(request, zod4(VertrouwenscontactSchema));

		if (!heeftToegang(locals)) {
			return fail(403, { form });
		}

		if (!locals.praesidium?.id) {
			return message(form, {
				type: 'error',
				text: 'Er is geen actief academiejaar gevonden.'
			});
		}

		if (!form.valid) {
			return fail(400, { form });
		}

		try {
			const vertrouwenscontactData: Record<string, unknown> = {
				voornaam: form.data.voornaam,
				familienaam: form.data.familienaam,
				email: form.data.email,
				kamernummer: form.data.kamernummer,
				volgorde: form.data.volgorde,
				praesidium: locals.praesidium.id
			};

			if (form.data.avatar instanceof File && form.data.avatar.size > 0) {
				vertrouwenscontactData.avatar = form.data.avatar;
			}

			if (form.data.id) {
				await locals.pb
					.collection('vertrouwenscontacten')
					.update(form.data.id, vertrouwenscontactData);
			} else {
				await locals.pb
					.collection('vertrouwenscontacten')
					.create(vertrouwenscontactData);
			}

			return message(form, {
				type: 'success',
				text: 'Vertrouwenscontact succesvol opgeslagen.'
			});
		} catch (err) {
			console.error('Fout bij opslaan vertrouwenscontact:', err);

			return message(form, {
				type: 'error',
				text: 'Er ging iets mis bij het opslaan van het vertrouwenscontact.'
			});
		}
	},

	verwijder_vertrouwenscontact: async ({ request, locals }) => {
		const form = await superValidate(
			request,
			zod4(VerwijderVertrouwenscontactSchema)
		);

		if (!heeftToegang(locals)) {
			return fail(403, { form });
		}

		if (!form.valid) {
			return fail(400, { form });
		}

		try {
			await locals.pb
				.collection('vertrouwenscontacten')
				.delete(form.data.id);

			return message(form, {
				type: 'success',
				text: 'Vertrouwenscontact succesvol verwijderd.'
			});
		} catch (err) {
			console.error('Fout bij verwijderen vertrouwenscontact:', err);

			return message(form, {
				type: 'error',
				text: 'Er ging iets mis bij het verwijderen van het vertrouwenscontact.'
			});
		}
	},

    wijzig_volgorde: async ({ request, locals }) => {
	if (!heeftToegang(locals)) {
		return fail(403);
	}

	if (!locals.praesidium?.id) {
		return fail(500);
	}

	try {
		const gegevens = await request.formData();
		const volgorde = JSON.parse(String(gegevens.get('volgorde')));

		if (
			!Array.isArray(volgorde) ||
			!volgorde.every((id) => typeof id === 'string') ||
			new Set(volgorde).size !== volgorde.length
		) {
			return fail(400);
		}

		const vertrouwensleden = await locals.pb
			.collection('vertrouwenscontacten')
			.getFullList({
				filter: `praesidium = '${locals.praesidium.id}'`
			});

		const bestaandeIds = vertrouwensleden.map((lid) => lid.id);

		if (
			volgorde.length !== bestaandeIds.length ||
			!bestaandeIds.every((id) => volgorde.includes(id))
		) {
			return fail(400);
		}

		for (const [index, id] of volgorde.entries()) {
			await locals.pb.collection('vertrouwenscontacten').update(id, {
				volgorde: index + 1
			});
		}

		return { success: true };
	} catch (err) {
		console.error('Fout bij wijzigen vertrouwenscontactvolgorde:', err);
		return fail(500);
	}
}
};