import { z } from 'zod';

export const gebruikersnamen = [
	'Tablet',
	'Lustrum2',
	'Lustrum1',
	'Scriptor',
	'PR-Extern',
	'PR-Intern',
	'Milieu',
	'Cantor',
	'Zeden',
	'Meter2',
	'Meter1',
	'Peter2',
	'Peter1',
	'VM3',
	'VM2',
	'VM1',
	'Internationaal',
	'Schachtentemmer',
	'ICT',
	'Secretaris',
	'Bar2',
	'Bar1',
	'Feest2',
	'Feest1',
	'Sport2',
	'Sport1',
	'Cultuur2',
	'Cultuur1',
	'Penning',
	'Praeses',
	'Vice-Praeses'
] as const;

export const LoginGebruikerSchema = z.object({
	gebruikersnaam: z.enum(gebruikersnamen, { error: 'Selecteer een gebruiker.' })
		.default('Praeses'),
	wachtwoord: z.string({ error: 'Wachtwoord is een verplicht veld.' })
});

export const VerslagSchema = z.object({
	id: z.string().optional(),
	pdf: z.instanceof(File).optional(),
	naam: z.string({ error: 'Naam is een verplicht veld.' })
});
export const VerwijderVerslagSchema = z.object({
	id: z.string()
});

export const AugustjesSchema = z.object({
	id: z.string().optional(),
	pdf: z.instanceof(File).optional(),
	naam: z.string({ error: 'Naam is een verplicht veld.' })
});
export const VerwijderAugustjeSchema = z.object({
	id: z.string()
});

export const ActiviteitSchema = z.object({
	id: z.string(),
	naam: z.string({ error: 'Naam is een verplicht veld.' }),
	omschrijving: z.string({ error: 'Omschrijving is een verplicht veld.' }),
	locatie: z.string().optional(),
	datum: z.any(),
	activiteitstype: z.string({ error: 'Activiteitstype is een verplicht veld.' }),
	banner: z.instanceof(File).optional(),
	formlink: z.string().optional()
});

export const VerwijderActiviteitSchema = z.object({
	id: z.string()
});

export const DrankjeSchema = z.object({
	id: z.string().optional(),
	naam: z.string({ error: 'Naam is een verplicht veld.' }),
	foto: z.instanceof(File).optional(),
	actief: z.preprocess(
		(value) => {
			if (value === 'true') return true;
			if (value === 'false') return false;
			return value;
		},
		z.boolean()
	).default(true),
	volgorde: z.coerce.number().default(0)
});

export const VerwijderDrankjeSchema = z.object({
    id: z.string()
});

export const BaravondSchema = z.object({
    id: z.string().optional(),
    naam: z.string({ error: 'Naam is een verplicht veld.' }),
    datum: z.any(),
});

export const VerwijderBaravondSchema = z.object({
    id: z.string()
});

export const SponsorSchema = z.object({
	id: z.string().optional(),
	naam: z.string({ error: 'Naam is een verplicht veld.' }),
	logo: z.instanceof(File).optional(),
	website: z.string().optional(),
	beschrijving: z.string().optional(),
	actief: z.preprocess(
		(value) => {
			if (value === 'true') return true;
			if (value === 'false') return false;
			return value;
		},
		z.boolean()
	).default(true),
	volgorde: z.coerce.number().default(0)
});

export const VerwijderSponsorSchema = z.object({
	id: z.string()
});

export const VertrouwenscontactSchema = z.object({
	id: z.string().optional(),
	voornaam: z.string({ error: 'Voornaam is een verplicht veld.' }),
	familienaam: z.string({ error: 'Familienaam is een verplicht veld.' }),
	email: z
		.string({ error: 'E-mailadres is een verplicht veld.' })
		.email('Vul een geldig e-mailadres in.'),
	kamernummer: z.string().optional(),
	avatar: z.instanceof(File).optional(),
	volgorde: z.coerce.number().default(0)
});

export const VerwijderVertrouwenscontactSchema = z.object({
	id: z.string()
});

export const ProfielSchema = z.object({
	id: z.string(),
	voornaam: z.string({ error: 'Voornaam is een verplicht veld.' }),
	familienaam: z.string({ error: 'Familienaam is een verplicht veld.' }),
	avatar: z.instanceof(File).optional(),
	studierichting: z.string().optional(),
	woonplaats: z.string().optional(),
	oud_wachtwoord: z.string().optional(),
	nieuw_wachtwoord: z.string().optional()
});

export const WachtwoordSchema = z.object({
	id: z.string(),
	oldPassword: z.string(),
	password: z.string(),
	passwordConfirm: z.string()
});

export const FakkelsBakkenSchema = z.object({
	id: z.string(),
	fakkels: z.coerce.number(),
	bakken: z.coerce.number()
});

export const NieuweConnectieSchema = z.object({
	persoon1_naam: z.string().trim().min(1, 'Naam is verplicht.'),
	persoon1_club: z.string().trim().min(1, 'Club is verplicht.'),
	persoon2_naam: z.string().trim().min(1, 'Naam is verplicht.'),
	persoon2_club: z.string().trim().min(1, 'Club is verplicht.'),
	type: z
		.union([
			z.literal(''),
			z.enum([
				'GEMUILD',
				'SEKS',
				'RELATIE',
				'KUSJE',
				'DATEN',
				'VOORSPEL'
			])
		])
		.default('')
		.refine((value) => value !== '', {
			message: 'Selecteer een type connectie.'
		}),
	extra_info: z.string().optional()
});

export const NieuwePersoonSchema = z.object({
	naam: z.string(),
	club: z.string()
});

export const VerwijderVerkiezingenSchema = z.object({
	id: z.string()
})

export const StemmingSchema = z.object({
	id: z.string().optional(),
	naam: z.string({ error: 'Naam is een verplicht veld.' }),
	opties: z.string({ error: 'Opties zijn een verplicht veld.' })
});

export const VerwijderStemmingSchema = z.object({
	stemming_id: z.string()
})

export const NieuweVerkiezingSchema = z.object({
	naam: z.string().trim().min(1, 'Naam is een verplicht veld.')
});

export const VerkiezingenSchema = z.object({
	id: z.string(),
	naam: z.string(),
	stemgerechtigde_functies: z.array(z.string()),
	toegangscodes: z.array(z.string()),
	stemmingen: z.array(StemmingSchema),
	praesidium: z.string(),
	actief: z.boolean()
});

export const StemgerechtigdeFunctiesSchema = z.object({
	geselecteerde_functies: z.preprocess(
		(value) => {
			if (Array.isArray(value) && value.length === 1 && typeof value[0] === 'string') {
				return value[0] ? value[0].split(',').filter(Boolean) : [];
			}

			if (typeof value === 'string') {
				return value ? value.split(',').filter(Boolean) : [];
			}

			return value;
		},
		z.array(z.string())
	)
});

export const StemSchema = z.object({
	stemmer_id: z.string(),
	verkiezing_id: z.string(),
	stemming_id: z.string(),
	optie: z.string()
});
