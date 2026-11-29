import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const sponsors = await locals.pb.collection('sponsors').getFullList({
		filter: 'actief = true',
		sort: 'volgorde'
	});

	return {
		sponsors: sponsors.map((sponsor) => ({
			id: sponsor.id,
			naam: sponsor.naam,
			website: sponsor.website,
			beschrijving: sponsor.beschrijving,
			logo: sponsor.logo
				? locals.pb.files.getUrl(sponsor, sponsor.logo)
				: null
		}))
	};
};