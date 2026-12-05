import { error, fail } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types';
import { sorteer_door_functie } from '$lib/utils/functieSort';
import { maakPocketBaseAdmin } from '$lib/server/pocketbase-admin';

const toegestaneFuncties = ['Praeses', 'Vice-Praeses', 'Penning', 'ICT'];

type Academiejaar = {
	id: string;
	academiejaar: string;
	actief: boolean;
};

type Functie = {
	id: string;
	username: string;
};

type Praesidiumlid = {
	id: string;
	voornaam: string;
	familienaam: string;
	avatar: string;
	woonplaats: string;
	studierichting: string;
	praesidium: string;
	functie: string;
	keizer: boolean;
	expand?: {
		functie?: Functie;
	};
};

function heeftToegang(locals: App.Locals) {
	const username = locals.pb.authStore.model?.username;

	return (
		locals.pb.authStore.isValid &&
		typeof username === 'string' &&
		toegestaneFuncties.includes(username)
	);
}

function maakLidSleutel(lid: { voornaam: string; familienaam: string }) {
	return `${lid.voornaam.trim().toLowerCase()}|${lid.familienaam.trim().toLowerCase()}`;
}

async function haalGeselecteerdPraesidium(
	locals: App.Locals,
	request: Request
): Promise<Academiejaar | null> {
	const url = new URL(request.url);
	const praesidiumId = url.searchParams.get('praesidium');

	try {
		const praesidium = praesidiumId
			? await locals.pb.collection('praesidia').getOne(praesidiumId)
			: locals.praesidium;

		if (!praesidium?.id) return null;

		const jaar = praesidium as unknown as Academiejaar;
		const startjaar = Number(jaar.academiejaar.split('-')[0]);

		if (!jaar.actief && startjaar < new Date().getFullYear()) {
			return null;
		}

		return jaar;
	} catch {
		return null;
	}
}

export const load: PageServerLoad = async ({ locals, url }) => {
	if (!heeftToegang(locals)) {
		throw error(403, 'Je hebt geen toegang tot deze pagina.');
	}

	const academiejarenRaw = await locals.pb.collection('praesidia').getFullList({
		sort: '-academiejaar'
	});

	const alleAcademiejaren = academiejarenRaw as unknown as Academiejaar[];

	const huidigJaar = new Date().getFullYear();

	const academiejaren = alleAcademiejaren.filter((jaar) => {
		const startJaar = Number(jaar.academiejaar.split('-')[0]);
		return jaar.actief || startJaar >= huidigJaar;
	});

	const gevraagdId = url.searchParams.get('praesidium');

	const geselecteerdPraesidium =
		academiejaren.find((jaar) => jaar.id === gevraagdId) ??
		academiejaren.find((jaar) => jaar.actief);

	if (!geselecteerdPraesidium) {
		throw error(500, 'Er kon geen academiejaar geselecteerd worden.');
	}

	const actiefPraesidium = alleAcademiejaren.find((jaar) => jaar.actief);

	const [praesidiumledenRaw, functiesRaw] = await Promise.all([
		locals.pb.collection('praesidium_leden').getFullList({
			filter: `praesidium = '${geselecteerdPraesidium.id}'`,
			expand: 'functie'
		}),
		locals.pb.collection('functies').getFullList()
	]);

	const leden = praesidiumledenRaw as unknown as Praesidiumlid[];
	const functies = functiesRaw as unknown as Functie[];

	const gesorteerdeLeden = [...leden].sort((a, b) =>
	sorteer_door_functie(
		a.expand?.functie?.username ?? '',
		b.expand?.functie?.username ?? ''
	)
);

	const gebruikteFunctieIds = leden.map((lid) => lid.functie);

	const beschikbareFuncties = functies
		.filter((functie) => functie.username !== 'Tablet')
		.filter((functie) => !gebruikteFunctieIds.includes(functie.id))
		.sort((a, b) => sorteer_door_functie(a.username, b.username))
		.map((functie) => ({
			id: functie.id,
			naam: functie.username.replace(/[0-9]+$/, '')
		}));

		// Leden van het actieve jaar ophalen voor overname naar een toekomstig jaar.
	// Dit blijft mogelijk wanneer er al leden aan het doeljaar zijn toegevoegd.
	const kanOvernemen = !geselecteerdPraesidium.actief && !!actiefPraesidium;

	let overTeNemenLeden: {
		id: string;
		voornaam: string;
		familienaam: string;
		avatar: string;
		woonplaats: string;
		studierichting: string;
		huidigeFunctie: string;
		huidigeFunctieId: string;
		alAanwezig: boolean;
	}[] = [];

	if (kanOvernemen && actiefPraesidium) {
		const [actieveLedenRaw, bestaandeLedenRaw] = await Promise.all([
			locals.pb.collection('praesidium_leden').getFullList({
				filter: `praesidium = '${actiefPraesidium.id}'`,
				expand: 'functie'
			}),
			locals.pb.collection('praesidium_leden').getFullList({
				filter: `praesidium = '${geselecteerdPraesidium.id}'`
			})
		]);

		const actieveLeden = (actieveLedenRaw as unknown as Praesidiumlid[]).filter(
			(lid) => lid.expand?.functie?.username !== 'Tablet'
		);
		const bestaandeLeden = bestaandeLedenRaw as unknown as Praesidiumlid[];

		const bestaandeSleutels = new Set(bestaandeLeden.map(maakLidSleutel));

		const gesorteerdeActieveLeden = [...actieveLeden].sort((a, b) =>
			sorteer_door_functie(
				a.expand?.functie?.username ?? '',
				b.expand?.functie?.username ?? ''
			)
		);

		overTeNemenLeden = gesorteerdeActieveLeden.map((lid) => ({
			id: lid.id,
			voornaam: lid.voornaam,
			familienaam: lid.familienaam,
			avatar: lid.avatar ? locals.pb.getFileUrl(lid, lid.avatar) : '',
			woonplaats: lid.woonplaats ?? '',
			studierichting: lid.studierichting ?? '',
			huidigeFunctie: lid.expand?.functie?.username?.replace(/[0-9]+$/, '') ?? '',
			huidigeFunctieId: lid.functie,
			alAanwezig: bestaandeSleutels.has(maakLidSleutel(lid))
		}));
	}

	return {
		breadcrumb: {
			label: 'Praesidiumleden'
		},
		academiejaren,
		geselecteerdPraesidiumId: geselecteerdPraesidium.id,
		geselecteerdAcademiejaar: geselecteerdPraesidium.academiejaar,
		praesidiumleden: gesorteerdeLeden.map((lid) => ({
			id: lid.id,
			voornaam: lid.voornaam,
			familienaam: lid.familienaam,
			avatar: lid.avatar
				? locals.pb.getFileUrl(lid, lid.avatar)
				: '',
			functie: lid.expand?.functie?.username?.replace(/[0-9]+$/, '') ?? '',
			functieId: lid.functie,
			keizer: lid.keizer
		})),
		beschikbareFuncties,
		kanOvernemen,
		bronAcademiejaar: actiefPraesidium?.academiejaar ?? null,
		overTeNemenLeden
	};
};

export const actions: Actions = {
	keizer: async ({ locals, request }) => {
		if (!heeftToegang(locals)) {
			return fail(403, { message: 'Je hebt geen toegang.' });
		}

		const praesidium = await haalGeselecteerdPraesidium(locals, request);

		if (!praesidium) {
			return fail(400, { message: 'Ongeldig academiejaar.' });
		}

		const formData = await request.formData();
		const lidId = String(formData.get('lidId') ?? '');

		if (!lidId) {
			return fail(400, { message: 'Geen praesidiumlid geselecteerd.' });
		}

		try {
			const lid = (await locals.pb
				.collection('praesidium_leden')
				.getOne(lidId)) as unknown as Praesidiumlid;

			if (lid.praesidium !== praesidium.id) {
				return fail(403, { message: 'Dit lid behoort niet tot dit academiejaar.' });
			}

			await locals.pb.collection('praesidium_leden').update(lidId, {
				keizer: !lid.keizer
			});

			return { success: true };
		} catch {
			return fail(500, { message: 'De keizerstatus kon niet aangepast worden.' });
		}
	},

	toevoegen: async ({ locals, request }) => {
		if (!heeftToegang(locals)) {
			return fail(403, { message: 'Je hebt geen toegang.' });
		}

		const praesidium = await haalGeselecteerdPraesidium(locals, request);

		if (!praesidium) {
			return fail(400, { message: 'Ongeldig academiejaar.' });
		}

		const formData = await request.formData();

		const voornaam = String(formData.get('voornaam') ?? '').trim();
		const familienaam = String(formData.get('familienaam') ?? '').trim();
		const functieId = String(formData.get('functie') ?? '');

		if (!voornaam || !familienaam || !functieId) {
			return fail(400, { message: 'Vul alle velden in.' });
		}

		try {
			const functie = (await locals.pb
				.collection('functies')
				.getOne(functieId)) as unknown as Functie;

			if (functie.username === 'Tablet') {
				return fail(400, {
					message: 'De Tablet-account kan niet als praesidiumlid toegevoegd worden.'
				});
			}

			const bestaandeLeden = (await locals.pb
				.collection('praesidium_leden')
				.getFullList({
					filter: `praesidium = '${praesidium.id}'`
				})) as unknown as Praesidiumlid[];

			if (bestaandeLeden.some((lid) => lid.functie === functie.id)) {
				return fail(400, { message: 'Deze functie is al ingevuld.' });
			}

			await locals.pb.collection('praesidium_leden').create({
				voornaam,
				familienaam,
				functie: functie.id,
				praesidium: praesidium.id,
				keizer: false
			});

			return { toevoegSuccess: true };
		} catch {
			return fail(500, { message: 'Het praesidiumlid kon niet toegevoegd worden.' });
		}
	},

	verwijderen: async ({ locals, request }) => {
		if (!heeftToegang(locals)) {
			return fail(403, { message: 'Je hebt geen toegang.' });
		}

		const praesidium = await haalGeselecteerdPraesidium(locals, request);

		if (!praesidium) {
			return fail(400, { message: 'Ongeldig academiejaar.' });
		}

		const formData = await request.formData();
		const lidId = String(formData.get('lidId') ?? '');

		if (!lidId) {
			return fail(400, { message: 'Geen praesidiumlid geselecteerd.' });
		}

		try {
			const lid = (await locals.pb
				.collection('praesidium_leden')
				.getOne(lidId)) as unknown as Praesidiumlid;

			if (lid.praesidium !== praesidium.id) {
				return fail(403, { message: 'Dit lid behoort niet tot dit academiejaar.' });
			}

			await locals.pb.collection('praesidium_leden').delete(lidId);

			return { verwijderSuccess: true };
		} catch {
			return fail(500, { message: 'Het praesidiumlid kon niet verwijderd worden.' });
		}
	},

	wachtwoordResetten: async ({ locals, request }) => {
		if (!heeftToegang(locals)) {
			return fail(403, { message: 'Je hebt geen toegang.' });
		}

		const praesidium = await haalGeselecteerdPraesidium(locals, request);

		if (!praesidium) {
			return fail(400, { message: 'Ongeldig academiejaar.' });
		}

		const formData = await request.formData();
		const lidId = String(formData.get('lidId') ?? '');

		if (!lidId) {
			return fail(400, { message: 'Geen praesidiumlid geselecteerd.' });
		}

		let adminPb: Awaited<ReturnType<typeof maakPocketBaseAdmin>> | null = null;

		try {
			const lid = (await locals.pb
				.collection('praesidium_leden')
				.getOne(lidId)) as unknown as Praesidiumlid;

			if (lid.praesidium !== praesidium.id || !lid.functie) {
				return fail(403, { message: 'Dit lid behoort niet tot dit academiejaar.' });
			}

			const instellingen = await locals.pb
				.collection('academiejaar_instellingen')
				.getFirstListItem(`praesidium = '${praesidium.id}'`);

			const standaardwachtwoord = String(
				(instellingen as unknown as { standaardwachtwoord?: string })
					.standaardwachtwoord ?? ''
			);

			if (!standaardwachtwoord) {
				return fail(400, {
					message: 'Er is nog geen standaardwachtwoord ingesteld voor dit academiejaar.'
				});
			}

			adminPb = await maakPocketBaseAdmin();

			await adminPb.collection('functies').update(lid.functie, {
				password: standaardwachtwoord,
				passwordConfirm: standaardwachtwoord
			});

			return {
				resetSuccess: true,
				resetNaam: `${lid.voornaam} ${lid.familienaam}`
			};
		} catch {
			return fail(500, { message: 'Het wachtwoord kon niet gereset worden.' });
		} finally {
			adminPb?.authStore.clear();
		}
	},

	overnemen: async ({ locals, request }) => {
		if (!heeftToegang(locals)) {
			return fail(403, { message: 'Je hebt geen toegang.' });
		}

		const doelPraesidium = await haalGeselecteerdPraesidium(locals, request);

		if (!doelPraesidium || doelPraesidium.actief) {
			return fail(400, { message: 'Je kan alleen leden overnemen naar een toekomstig academiejaar.' });
		}

		const actieveJarenRaw = await locals.pb.collection('praesidia').getFullList({
			filter: 'actief = true'
		});

		const actieveJaren = actieveJarenRaw as unknown as Academiejaar[];
		const bronPraesidium = actieveJaren[0];

		if (!bronPraesidium) {
			return fail(400, { message: 'Er is geen actief academiejaar gevonden.' });
		}

				const bestaandeLedenRaw = await locals.pb.collection('praesidium_leden').getFullList({
			filter: `praesidium = '${doelPraesidium.id}'`
		});

		const bestaandeLeden = bestaandeLedenRaw as unknown as Praesidiumlid[];
		const bestaandeSleutels = new Set(bestaandeLeden.map(maakLidSleutel));

		const formData = await request.formData();
		const lidIds = formData.getAll('lidIds').map(String);

		if (lidIds.length === 0) {
			return fail(400, { message: 'Er zijn geen leden geselecteerd om over te nemen.' });
		}

		if (new Set(lidIds).size !== lidIds.length) {
			return fail(400, { message: 'Een lid werd meer dan één keer geselecteerd.' });
		}

		const actieveLedenRaw = await locals.pb.collection('praesidium_leden').getFullList({
			filter: `praesidium = '${bronPraesidium.id}'`,
			expand: 'functie'
		});

		const actieveLeden = (actieveLedenRaw as unknown as Praesidiumlid[]).filter(
			(lid) => lid.expand?.functie?.username !== 'Tablet'
		);

		const teKopierenLeden = lidIds.map((id) =>
			actieveLeden.find((lid) => lid.id === id)
		);

		if (teKopierenLeden.some((lid) => !lid)) {
			return fail(400, { message: 'Een of meerdere geselecteerde leden zijn niet geldig.' });
		}

        		if (
			(teKopierenLeden as Praesidiumlid[]).some((lid) =>
				bestaandeSleutels.has(maakLidSleutel(lid))
			)
		) {
			return fail(400, {
				message: 'Een of meerdere geselecteerde leden zijn al aanwezig in dit academiejaar.'
			});
		}

		const geselecteerdeFuncties = lidIds.map((id) =>
			String(formData.get(`functie_${id}`) ?? '')
		);

		if (geselecteerdeFuncties.some((id) => !id)) {
			return fail(400, { message: 'Selecteer voor elk lid een functie.' });
		}

		if (new Set(geselecteerdeFuncties).size !== geselecteerdeFuncties.length) {
			return fail(400, { message: 'Elke functie kan maar aan één lid toegewezen worden.' });
		}

        		if (
			geselecteerdeFuncties.some((functieId) =>
				bestaandeLeden.some((lid) => lid.functie === functieId)
			)
		) {
			return fail(400, {
				message: 'Een of meerdere geselecteerde functies zijn al ingevuld in dit academiejaar.'
			});
		}

		const functiesRaw = await locals.pb.collection('functies').getFullList();
		const functies = functiesRaw as unknown as Functie[];

		if (geselecteerdeFuncties.some((id) => !functies.some((functie) => functie.id === id))) {
			return fail(400, { message: 'Een geselecteerde functie bestaat niet.' });
		}

		if (geselecteerdeFuncties.some((id) => functies.some(
			(functie) => functie.id === id && functie.username === 'Tablet'
		))) {
			return fail(400, {
				message: 'De Tablet-account kan niet aan een praesidiumlid toegewezen worden.'
			});
		}

		// Profielfoto's vooraf ophalen, zodat een downloadfout niet halverwege
		// het aanmaken van de leden optreedt.
		const avatarBestanden = new Map<string, File>();

		try {
			for (const lid of teKopierenLeden as Praesidiumlid[]) {
				if (!lid.avatar) continue;

				const avatarUrl = locals.pb.getFileUrl(lid, lid.avatar);
				const response = await fetch(avatarUrl);

				if (!response.ok) {
					return fail(500, {
						message: `De profielfoto van ${lid.voornaam} ${lid.familienaam} kon niet opgehaald worden.`
					});
				}

				const blob = await response.blob();

				avatarBestanden.set(
					lid.id,
					new File([blob], lid.avatar, {
						type: blob.type || 'application/octet-stream'
					})
				);
			}
		} catch {
			return fail(500, { message: 'De profielfoto’s konden niet opgehaald worden.' });
		}

		try {
			for (let i = 0; i < lidIds.length; i++) {
				const bronLid = teKopierenLeden[i] as Praesidiumlid;
				const nieuwLid = new FormData();

				nieuwLid.append('voornaam', bronLid.voornaam);
				nieuwLid.append('familienaam', bronLid.familienaam);
				nieuwLid.append('woonplaats', bronLid.woonplaats ?? '');
				nieuwLid.append('studierichting', bronLid.studierichting ?? '');
				nieuwLid.append('praesidium', doelPraesidium.id);
				nieuwLid.append('functie', geselecteerdeFuncties[i]);
				nieuwLid.append('keizer', 'false');

				const avatar = avatarBestanden.get(bronLid.id);

				if (avatar) {
					nieuwLid.append('avatar', avatar);
				}

				await locals.pb.collection('praesidium_leden').create(nieuwLid);
			}

			return {
				overnemenSuccess: true,
				overnemenAantal: lidIds.length
			};
		} catch {
			return fail(500, {
				message:
					'Niet alle leden konden overgenomen worden. Controleer het toekomstige academiejaar voordat je opnieuw probeert.'
			});
		}
	}
};