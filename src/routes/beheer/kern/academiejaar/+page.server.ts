import { error, fail } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types';
import { maakPocketBaseAdmin } from '$lib/server/pocketbase-admin';
import { maakPraesidiumCacheLeeg } from '$lib/server/praesidium-cache';

const toegestaneFuncties = ['Praeses', 'Vice-Praeses', 'Penning', 'ICT'];

const heeftToegang = (locals: App.Locals) => {
	const gebruikersnaam = locals.pb.authStore.model?.username;

	return (
		locals.pb.authStore.isValid &&
		toegestaneFuncties.includes(gebruikersnaam ?? '')
	);
};

export const load: PageServerLoad = async ({ locals, url }) => {
	if (!heeftToegang(locals)) {
		error(403, 'Je hebt geen toegang tot deze pagina.');
	}

	const actiefPraesidium = locals.praesidium;

	if (!actiefPraesidium) {
		error(404, 'Er is geen actief academiejaar gevonden.');
	}

	const academiejarenRaw = await locals.pb
		.collection('praesidia')
		.getFullList({ sort: '-academiejaar' });

	const academiejaren = (
		academiejarenRaw as unknown as {
			id: string;
			academiejaar: string;
			actief: boolean;
		}[]
	).filter((jaar) => {
		const startjaar = Number(jaar.academiejaar.split('-')[0]);

		return jaar.actief || startjaar >= new Date().getFullYear();
	});

	const gevraagdId = url.searchParams.get('praesidium');

	const geselecteerdPraesidium =
		academiejaren.find((jaar) => jaar.id === gevraagdId) ??
		academiejaren.find((jaar) => jaar.actief);

	if (!geselecteerdPraesidium) {
		error(404, 'Er is geen geldig academiejaar gevonden.');
	}

	const instellingen = await locals.pb
		.collection('academiejaar_instellingen')
		.getFirstListItem(`praesidium = "${geselecteerdPraesidium.id}"`)
		.catch(() => null);

	const huidigJaar = Number(actiefPraesidium.academiejaar.split('-')[0]);
	const volgendAcademiejaar = `${huidigJaar + 1}-${huidigJaar + 2}`;

	return {
		academiejaar: geselecteerdPraesidium.academiejaar,
		praesidiumId: geselecteerdPraesidium.id,
		standaardwachtwoordIngesteld: Boolean(instellingen),
		volgendAcademiejaar,
		academiejaren,
		geselecteerdPraesidiumId: geselecteerdPraesidium.id
	};
};

export const actions: Actions = {
	opslaan: async ({ request, locals }) => {
	if (!heeftToegang(locals)) {
		error(403, 'Je hebt geen toegang tot deze actie.');
	}

	const formData = await request.formData();
	const praesidiumId = formData.get('praesidiumId');

	if (typeof praesidiumId !== 'string' || !praesidiumId) {
		return fail(400, { error: 'Selecteer een geldig academiejaar.' });
	}

	try {
		const praesidium = (await locals.pb
			.collection('praesidia')
			.getOne(praesidiumId)) as unknown as {
			id: string;
			academiejaar: string;
			actief: boolean;
		};

		const startjaar = Number(praesidium.academiejaar.split('-')[0]);

		if (!praesidium.actief && startjaar < new Date().getFullYear()) {
			return fail(400, {
				error: 'Dit academiejaar kan niet meer beheerd worden.'
			});
		}

		const collectie = locals.pb.collection('academiejaar_instellingen');

		const instellingen = await collectie
			.getFirstListItem(`praesidium = "${praesidium.id}"`)
			.catch((e: { status?: number }) => {
				if (e.status === 404) return null;
				throw e;
			});

		const oudWachtwoord = formData.get('oudWachtwoord');
		const nieuwWachtwoord = formData.get('nieuwWachtwoord');
		const herhaalWachtwoord = formData.get('herhaalWachtwoord');

		if (
			typeof nieuwWachtwoord !== 'string' ||
			typeof herhaalWachtwoord !== 'string'
		) {
			return fail(400, { error: 'Vul beide nieuwe wachtwoordvelden in.' });
		}

		if (nieuwWachtwoord.length < 8) {
			return fail(400, {
				error: 'Het nieuwe wachtwoord moet minstens 8 tekens bevatten.'
			});
		}

		if (nieuwWachtwoord !== herhaalWachtwoord) {
			return fail(400, {
				error: 'De nieuwe wachtwoorden komen niet overeen.'
			});
		}

		if (instellingen) {
			if (
				typeof oudWachtwoord !== 'string' ||
				oudWachtwoord !== instellingen.standaardwachtwoord
			) {
				return fail(400, {
					error: 'Het oude wachtwoord is niet correct.'
				});
			}

			await collectie.update(instellingen.id, {
				standaardwachtwoord: nieuwWachtwoord
			});
		} else {
			await collectie.create({
				praesidium: praesidium.id,
				standaardwachtwoord: nieuwWachtwoord
			});
		}

		return { success: true };
	} catch (e) {
		console.error('Fout bij opslaan standaardwachtwoord:', e);

		return fail(500, {
			error: 'Het standaardwachtwoord kon niet worden opgeslagen.'
		});
	}
},

    	tabletWachtwoordResetten: async ({ locals }) => {
		if (!heeftToegang(locals)) {
			error(403, 'Je hebt geen toegang tot deze actie.');
		}

		const praesidium = locals.praesidium;

		if (!praesidium) {
			return fail(404, {
				tabletResetFout: 'Er is geen actief academiejaar gevonden.'
			});
		}

		let adminPb: Awaited<ReturnType<typeof maakPocketBaseAdmin>> | null = null;

		try {
			// Haal het standaardwachtwoord van het actieve academiejaar op.
			const instellingen = await locals.pb
				.collection('academiejaar_instellingen')
				.getFirstListItem(`praesidium = "${praesidium.id}"`)
				.catch((e: { status?: number }) => {
					if (e.status === 404) return null;
					throw e;
				});

			if (!instellingen?.standaardwachtwoord) {
				return fail(400, {
					tabletResetFout:
						'Er is nog geen standaardwachtwoord ingesteld voor het actieve academiejaar.'
				});
			}

			// Zoek de afzonderlijke Tablet-account op.
			adminPb = await maakPocketBaseAdmin();

			const tabletAccount = await adminPb
				.collection('functies')
				.getFirstListItem('username = "Tablet"');

			// Stel het Tablet-wachtwoord gelijk aan het standaardwachtwoord.
			await adminPb.collection('functies').update(tabletAccount.id, {
				password: instellingen.standaardwachtwoord,
				passwordConfirm: instellingen.standaardwachtwoord
			});

			return { tabletResetSuccess: true };
		} catch (e) {
			console.error('Tablet-wachtwoord resetten mislukt:', e);

			return fail(500, {
				tabletResetFout: 'Het Tablet-wachtwoord kon niet worden gereset.'
			});
		} finally {
			adminPb?.authStore.clear();
		}
	},

	aanmaken: async ({ request, locals }) => {
		if (!heeftToegang(locals)) {
			error(403, 'Je hebt geen toegang tot deze actie.');
		}

		const praesidium = locals.praesidium;

		if (!praesidium) {
			return fail(404, {
				aanmaakFout: 'Er is geen actief academiejaar gevonden.'
			});
		}

		const formData = await request.formData();
		const academiejaar = String(formData.get('academiejaar') ?? '').trim();

		if (!/^\d{4}-\d{4}$/.test(academiejaar)) {
			return fail(400, {
				aanmaakFout: 'Vul een geldig academiejaar in, bijvoorbeeld 2027-2028.'
			});
		}

		const [startjaar, eindjaar] = academiejaar.split('-').map(Number);

		if (eindjaar !== startjaar + 1) {
			return fail(400, {
				aanmaakFout: 'Het academiejaar moet twee opeenvolgende jaren bevatten.'
			});
		}

		try {
			const bestaand = await locals.pb
				.collection('praesidia')
				.getFirstListItem(`academiejaar = "${academiejaar}"`)
				.catch((e: { status?: number }) => {
					if (e.status === 404) return null;
					throw e;
				});

			if (bestaand) {
				return fail(400, {
					aanmaakFout: 'Dit academiejaar bestaat al.'
				});
			}

			await locals.pb.collection('praesidia').create({
				academiejaar,
				actief: false
			});

			return {
				aanmaakSuccess: true,
				aangemaaktAcademiejaar: academiejaar
			};
		} catch (e) {
			console.error('Nieuw academiejaar aanmaken mislukt:', e);

			return fail(500, {
				aanmaakFout: 'Het nieuwe academiejaar kon niet worden aangemaakt.'
			});
		}
	},

    		activeren: async ({ request, locals }) => {
	if (!heeftToegang(locals)) {
		error(403, 'Je hebt geen toegang tot deze actie.');
	}

	const formData = await request.formData();
	const praesidiumId = formData.get('praesidiumId');

	if (typeof praesidiumId !== 'string' || !praesidiumId) {
		return fail(400, {
			activatieFout: 'Geen geldig academiejaar geselecteerd.'
		});
	}

	let adminPb: Awaited<ReturnType<typeof maakPocketBaseAdmin>> | null = null;
	let oudPraesidiumId: string | null = null;
	let oudPraesidiumGedeactiveerd = false;

	try {
		adminPb = await maakPocketBaseAdmin();

		const praesidia = adminPb.collection('praesidia');

		const nieuwPraesidium = (await praesidia.getOne(
			praesidiumId
		)) as unknown as {
			id: string;
			academiejaar: string;
			actief: boolean;
		};

		if (nieuwPraesidium.actief) {
			return fail(400, {
				activatieFout: 'Dit academiejaar is al actief.'
			});
		}

		const startjaar = Number(nieuwPraesidium.academiejaar.split('-')[0]);

		if (
			!Number.isFinite(startjaar) ||
			startjaar < new Date().getFullYear()
		) {
			return fail(400, {
				activatieFout:
					'Alleen het huidige of een toekomstig academiejaar kan geactiveerd worden.'
			});
		}

		// Controleer of er precies één huidig actief academiejaar is.
		const actievePraesidia = (await praesidia.getFullList({
			filter: 'actief = true'
		})) as unknown as {
			id: string;
			academiejaar: string;
			actief: boolean;
		}[];

		if (actievePraesidia.length !== 1) {
			return fail(409, {
				activatieFout:
					'Er moet precies één actief academiejaar zijn voordat je kunt overschakelen.'
			});
		}

		oudPraesidiumId = actievePraesidia[0].id;

		// Haal het standaardwachtwoord van het nieuwe academiejaar op.
		const instellingen = await adminPb
			.collection('academiejaar_instellingen')
			.getFirstListItem(`praesidium = "${nieuwPraesidium.id}"`)
			.catch((e: { status?: number }) => {
				if (e.status === 404) return null;
				throw e;
			});

		if (
			!instellingen?.standaardwachtwoord ||
			instellingen.standaardwachtwoord.length < 8
		) {
			return fail(400, {
				activatieFout:
					'Stel eerst een geldig standaardwachtwoord van minstens 8 tekens in voor dit academiejaar.'
			});
		}

		// Haal alle leden van het nieuwe academiejaar op.
		const leden = (await adminPb
			.collection('praesidium_leden')
			.getFullList({
				filter: `praesidium = "${nieuwPraesidium.id}"`
			})) as unknown as {
			id: string;
			functie: string;
		}[];

		if (leden.length === 0) {
			return fail(400, {
				activatieFout:
					'Voeg eerst een Praeses en de gewenste praesidiumleden toe.'
			});
		}

		// Controleer of ieder lid aan een functieaccount gekoppeld is.
		if (leden.some((lid) => !lid.functie)) {
			return fail(400, {
				activatieFout:
					'Niet alle praesidiumleden zijn aan een functieaccount gekoppeld.'
			});
		}

		// Haal de unieke functieaccounts op.
		const functieIds = [...new Set(leden.map((lid) => lid.functie))];

		const functieAccounts = await Promise.all(
			functieIds.map(async (functieId) => {
				return (await adminPb!
					.collection('functies')
					.getOne(functieId)) as unknown as {
					id: string;
					username: string;
				};
			})
		);

		// Een Praeses moet aanwezig zijn voordat activatie mogelijk is.
		const heeftPraeses = functieAccounts.some(
			(functie) => functie.username === 'Praeses'
		);

		if (!heeftPraeses) {
			return fail(400, {
				activatieFout:
					'Je kunt dit academiejaar niet activeren. Voeg eerst een Praeses toe aan het praesidium.'
			});
		}

		// Reset alle gekoppelde functieaccounts naar het standaardwachtwoord.
		// Dit gebeurt voordat het nieuwe academiejaar actief wordt.
		for (const functie of functieAccounts) {
			await adminPb.collection('functies').update(functie.id, {
				password: instellingen.standaardwachtwoord,
				passwordConfirm: instellingen.standaardwachtwoord
			});
		}

		// Alle controles en wachtwoordaanpassingen zijn geslaagd.
		// Deactiveer nu het huidige academiejaar.
		await praesidia.update(oudPraesidiumId, {
			actief: false
		});

		oudPraesidiumGedeactiveerd = true;

		try {
			// Activeer het nieuwe academiejaar.
			await praesidia.update(nieuwPraesidium.id, {
				actief: true
			});
		} catch (e) {
			// Herstel het oude actieve academiejaar als dit mislukt.
			await praesidia.update(oudPraesidiumId, {
				actief: true
			});

			oudPraesidiumGedeactiveerd = false;
			throw e;
		}

		// Wis de cache zodat de website onmiddellijk het nieuwe jaar gebruikt.
		maakPraesidiumCacheLeeg();

		return {
			activatieSuccess: true,
			geactiveerdAcademiejaar: nieuwPraesidium.academiejaar
		};
	} catch (e) {
		console.error('Academiejaar activeren mislukt:', e);

		// Extra herstelpoging als het oude jaar gedeactiveerd werd.
		if (oudPraesidiumId && oudPraesidiumGedeactiveerd && adminPb) {
			try {
				await adminPb.collection('praesidia').update(oudPraesidiumId, {
					actief: true
				});
			} catch (herstelFout) {
				console.error(
					'Herstellen van het oude actieve academiejaar is mislukt:',
					herstelFout
				);
			}
		}

		return fail(500, {
			activatieFout:
				'Het academiejaar kon niet worden geactiveerd. Controleer de instellingen en probeer opnieuw.'
		});
	} finally {
		adminPb?.authStore.clear();
	}
},

    verwijderen: async ({ request, locals }) => {
	if (!heeftToegang(locals)) {
		error(403, 'Je hebt geen toegang tot deze actie.');
	}

	const formData = await request.formData();
	const praesidiumId = formData.get('praesidiumId');

	if (typeof praesidiumId !== 'string' || !praesidiumId) {
		return fail(400, {
			verwijderFout: 'Geen geldig academiejaar geselecteerd.'
		});
	}

	try {
		const praesidium = (await locals.pb
	.collection('praesidia')
	.getOne(praesidiumId)) as unknown as {
	id: string;
	academiejaar: string;
	actief: boolean;
};

		if (praesidium.actief) {
			return fail(400, {
				verwijderFout: 'Het actieve academiejaar kan niet verwijderd worden.'
			});
		}

		const startjaar = Number(praesidium.academiejaar.split('-')[0]);

		if (!Number.isFinite(startjaar) || startjaar < new Date().getFullYear()) {
			return fail(400, {
				verwijderFout: 'Alleen toekomstige academiejaren kunnen verwijderd worden.'
			});
		}

		const leden = await locals.pb
			.collection('praesidium_leden')
			.getFirstListItem(`praesidium = "${praesidiumId}"`)
			.catch((e: { status?: number }) => {
				if (e.status === 404) return null;
				throw e;
			});

		if (leden) {
			return fail(400, {
				verwijderFout:
					'Dit academiejaar bevat al praesidiumleden. Verwijder eerst deze leden.'
			});
		}

		const instellingen = await locals.pb
			.collection('academiejaar_instellingen')
			.getFirstListItem(`praesidium = "${praesidiumId}"`)
			.catch((e: { status?: number }) => {
				if (e.status === 404) return null;
				throw e;
			});

		if (instellingen) {
			await locals.pb
				.collection('academiejaar_instellingen')
				.delete(instellingen.id);
		}

		await locals.pb.collection('praesidia').delete(praesidiumId);

		return {
			verwijderSuccess: true,
			verwijderdAcademiejaar: praesidium.academiejaar
		};
	} catch (e) {
		console.error('Academiejaar verwijderen mislukt:', e);

		return fail(500, {
			verwijderFout: 'Het academiejaar kon niet worden verwijderd.'
		});
	}
}
};