import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

const toegestaneFuncties = ['Praeses', 'Vice-Praeses', 'Penning', 'ICT'];

export const load: PageServerLoad = async ({ locals }) => {
	if (!locals.pb.authStore.isValid) {
		throw error(403, 'Je hebt geen toegang tot deze pagina.');
	}

	const gebruikersnaam = locals.pb.authStore.model?.username;

	if (!gebruikersnaam || !toegestaneFuncties.includes(gebruikersnaam)) {
		throw error(403, 'Je hebt geen toegang tot deze pagina.');
	}

	return {
	breadcrumb: {
		label: 'Kernbeheer'
	}
};
};