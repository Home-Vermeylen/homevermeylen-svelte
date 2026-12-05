import { error, fail } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types';
import { sorteer_door_functie } from '$lib/utils/functieSort';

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

	try {
		const praesidium = await locals.pb
			.collection('praesidia')
			.getFirstListItem('actief = true');

		const alleLeden = await locals.pb.collection('praesidium_leden').getFullList({
			filter: `praesidium = "${praesidium.id}"`,
			expand: 'functie',
			sort: 'familienaam,voornaam'
		});

		const leden = alleLeden.map((lid) => {
			const uitgebreidLid = lid as unknown as {
				id: string;
				voornaam: string;
				familienaam: string;
				kiescomite: boolean;
				functie: string;
				expand?: {
					functie?: {
						functie_naam?: string;
                        username?: string;
					};
				};
			};

			return {
				id: uitgebreidLid.id,
				voornaam: uitgebreidLid.voornaam,
				familienaam: uitgebreidLid.familienaam,
				kiescomite: uitgebreidLid.kiescomite,
				functieNaam: uitgebreidLid.expand?.functie?.functie_naam ?? '',
                functieUsername: uitgebreidLid.expand?.functie?.username ?? ''
			};
		});

		return {
			breadcrumb: {
				label: 'Kiescomité'
			},
			leden: leden
	.filter((lid) => lid.kiescomite)
	.sort((a, b) => sorteer_door_functie(a.functieUsername, b.functieUsername)),

beschikbareLeden: leden
	.filter((lid) => !lid.kiescomite)
	.sort((a, b) => sorteer_door_functie(a.functieUsername, b.functieUsername))
		};
	} catch (err) {
		console.error('Fout bij ophalen kiescomité:', err);
		throw error(500, 'Het kiescomité kon niet worden opgehaald.');
	}
};

export const actions: Actions = {
	toevoegen: async ({ request, locals }) => {
		if (!heeftToegang(locals)) {
			return fail(403, { fout: 'Je hebt geen toegang tot deze actie.' });
		}

		const gegevens = await request.formData();
		const lidId = gegevens.get('lidId');

		if (typeof lidId !== 'string' || !lidId) {
			return fail(400, { fout: 'Selecteer een praesidiumlid.' });
		}

		try {
			const praesidium = await locals.pb
				.collection('praesidia')
				.getFirstListItem('actief = true');

			const lid = await locals.pb.collection('praesidium_leden').getOne(lidId);

			if (lid.praesidium !== praesidium.id) {
				return fail(400, { fout: 'Dit lid behoort niet tot het actieve praesidium.' });
			}

			if ((lid as unknown as { kiescomite: boolean }).kiescomite === true) {
				return fail(400, { fout: 'Dit lid maakt al deel uit van het kiescomité.' });
			}

			await locals.pb.collection('praesidium_leden').update(lidId, {
				kiescomite: true
			});

			return { toevoegSuccess: true };
		} catch (err) {
			console.error('Fout bij toevoegen kiescomitélid:', err);
			return fail(500, { fout: 'Het lid kon niet worden toegevoegd.' });
		}
	},

	verwijderen: async ({ request, locals }) => {
		if (!heeftToegang(locals)) {
			return fail(403, { fout: 'Je hebt geen toegang tot deze actie.' });
		}

		const gegevens = await request.formData();
		const lidId = gegevens.get('lidId');

		if (typeof lidId !== 'string' || !lidId) {
			return fail(400, { fout: 'Geen geldig lid geselecteerd.' });
		}

		try {
			const praesidium = await locals.pb
				.collection('praesidia')
				.getFirstListItem('actief = true');

			const lid = await locals.pb.collection('praesidium_leden').getOne(lidId);

			if (lid.praesidium !== praesidium.id) {
				return fail(400, { fout: 'Dit lid behoort niet tot het actieve praesidium.' });
			}

			await locals.pb.collection('praesidium_leden').update(lidId, {
				kiescomite: false
			});

			return { verwijderSuccess: true };
		} catch (err) {
			console.error('Fout bij verwijderen kiescomitélid:', err);
			return fail(500, { fout: 'Het lid kon niet worden verwijderd.' });
		}
	}
};