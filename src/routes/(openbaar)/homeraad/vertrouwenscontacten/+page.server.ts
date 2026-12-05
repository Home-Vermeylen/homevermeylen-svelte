import type { PageServerLoad } from './$types';

type Vertrouwenscontact = {
	id: string;
	voornaam: string;
	familienaam: string;
	email: string;
	kamernummer: string;
	avatar: string;
};

export const load: PageServerLoad = async ({ locals }) => {
	const vertrouwensleden = (await locals.pb
		.collection('vertrouwenscontacten')
		.getFullList({
			filter: `praesidium = '${locals.praesidium?.id}'`,
			sort: 'volgorde,voornaam'
		})) as Vertrouwenscontact[];

	return {
		vertrouwensleden: vertrouwensleden.map((lid) => ({
			...lid,
			avatar: lid.avatar ? locals.pb.files.getUrl(lid, lid.avatar) : null
		}))
	};
};