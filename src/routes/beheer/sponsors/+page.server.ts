import type { PageServerLoad, Actions } from './$types';
import { fail } from '@sveltejs/kit';
import { message, superValidate } from 'sveltekit-superforms';
import { zod4 } from 'sveltekit-superforms/adapters';
import { SponsorSchema } from '$lib/schemas';

export const load: PageServerLoad = async ({ locals }) => {
	const sponsors = await locals.pb.collection('sponsors').getFullList({
		sort: 'volgorde,naam'
	});

	return {
	breadcrumb: {
		label: 'Sponsors'
	},
	sponsors: sponsors.map((sponsor) => ({
		id: sponsor.id,
		naam: sponsor.naam,
		website: sponsor.website,
		beschrijving: sponsor.beschrijving,
		logo: sponsor.logo
			? locals.pb.files.getUrl(sponsor, sponsor.logo)
			: null,
		volgorde: sponsor.volgorde,
		actief: sponsor.actief
	})),
	form: await superValidate(zod4(SponsorSchema))
};
};

export const actions: Actions = {
	opslaan_sponsor: async ({ request, locals }) => {
		const form = await superValidate(request, zod4(SponsorSchema));

		if (!locals.pb.authStore.isValid) {
			return fail(403, { form });
		}

		if (!form.valid) {
			return fail(400, { form });
		}

		try {
			const sponsorData: Record<string, any> = {
				naam: form.data.naam,
				website: form.data.website,
				beschrijving: form.data.beschrijving,
				volgorde: form.data.volgorde,
				actief: form.data.actief
			};

			// Alleen een nieuw logo meesturen wanneer er een bestand gekozen is.
			if (form.data.logo instanceof File && form.data.logo.size > 0) {
				sponsorData.logo = form.data.logo;
			}

			if (form.data.id) {
				await locals.pb.collection('sponsors').update(form.data.id, sponsorData);
			} else {
				await locals.pb.collection('sponsors').create(sponsorData);
			}

			return message(form, {
				type: 'success',
				text: 'Sponsor succesvol opgeslagen.'
			});
		} catch (err) {
			console.error('Fout bij opslaan sponsor:', err);

			return message(form, {
				type: 'error',
				text: 'Er ging iets mis bij het opslaan van de sponsor.'
			});
		}
	},

	wijzig_volgorde: async ({ request, locals }) => {
		if (!locals.pb.authStore.isValid) {
			return fail(403, { error: 'Niet gemachtigd.' });
		}

		try {
			const formData = await request.formData();
			const volgordeRaw = formData.get('volgorde');

			if (typeof volgordeRaw !== 'string') {
				return fail(400, { error: 'Ongeldige volgorde.' });
			}

			const ids = JSON.parse(volgordeRaw);

			if (
				!Array.isArray(ids) ||
				!ids.every((id) => typeof id === 'string') ||
				new Set(ids).size !== ids.length
			) {
				return fail(400, { error: 'Ongeldige volgorde.' });
			}

			const bestaandeSponsors = await locals.pb.collection('sponsors').getFullList({
				fields: 'id'
			});

			const bestaandeIds = new Set(bestaandeSponsors.map((sponsor) => sponsor.id));

			if (
				ids.length !== bestaandeIds.size ||
				!ids.every((id) => bestaandeIds.has(id))
			) {
				return fail(400, { error: 'De sponsorvolgorde komt niet overeen.' });
			}

			for (const [index, id] of ids.entries()) {
				await locals.pb.collection('sponsors').update(id, {
					volgorde: index + 1
				});
			}

			return { success: true };
		} catch (err) {
			console.error('Fout bij wijzigen sponsorvolgorde:', err);

			return fail(500, {
				error: 'De sponsorvolgorde kon niet worden opgeslagen.'
			});
		}
	},
    wijzig_status_sponsor: async ({ request, locals }) => {
	if (!locals.pb.authStore.isValid) {
		return fail(403, { error: 'Niet gemachtigd.' });
	}

	try {
		const formData = await request.formData();
		const id = formData.get('id');

		if (typeof id !== 'string' || !id) {
			return fail(400, { error: 'Ongeldige sponsor.' });
		}

		const sponsor = await locals.pb.collection('sponsors').getOne(id);

		await locals.pb.collection('sponsors').update(id, {
			actief: !sponsor.actief
		});

		return { success: true };
	} catch (err) {
		console.error('Fout bij wijzigen sponsorstatus:', err);

		return fail(500, {
			error: 'De sponsorstatus kon niet worden gewijzigd.'
		});
	}
},
	verwijder_sponsor: async ({ request, locals }) => {
		if (!locals.pb.authStore.isValid) {
			return fail(403, { error: 'Niet gemachtigd.' });
		}

		try {
			const formData = await request.formData();
			const id = formData.get('id');

			if (typeof id !== 'string' || !id) {
				return fail(400, { error: 'Ongeldige sponsor.' });
			}

			// Controleren of de sponsor bestaat.
			await locals.pb.collection('sponsors').getOne(id);

			// Sponsor definitief verwijderen.
			await locals.pb.collection('sponsors').delete(id);

			return { success: true };
		} catch (err) {
			console.error('Fout bij verwijderen sponsor:', err);

			return fail(500, {
				error: 'De sponsor kon niet worden verwijderd.'
			});
		}
	}
};