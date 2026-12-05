import type { PageServerLoad } from './$types';

const toegestaneFuncties = ['Praeses', 'Vice-Praeses', 'Penning', 'ICT'];

export const load: PageServerLoad = async ({ locals }) => {
	const gebruikersnaam = locals.pb.authStore.model?.username;

	let toonKiescomite = false;

	if (locals.pb.authStore.isValid && locals.praesidium?.id) {
		try {
			const lid = await locals.pb
				.collection('praesidium_leden')
				.getFirstListItem(
					`praesidium = '${locals.praesidium.id}' && functie = '${locals.pb.authStore.model?.id}'`
				);

			toonKiescomite = (lid as { kiescomite?: boolean }).kiescomite === true;
		} catch {
			toonKiescomite = false;
		}
	}

	return {
		toonKernbeheer:
			locals.pb.authStore.isValid &&
			!!gebruikersnaam &&
			toegestaneFuncties.includes(gebruikersnaam),
		toonKiescomite
	};
};