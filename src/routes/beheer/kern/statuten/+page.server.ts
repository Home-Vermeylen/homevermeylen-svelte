import { error, fail } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types';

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
		const statuten = await locals.pb.collection('statuten').getFirstListItem('');

		return {
	breadcrumb: {
		label: 'Statuten'
	},
	statuten: {
		id: statuten.id,
		pdf: locals.pb.files.getUrl(statuten, statuten.pdf)
	}
};
	} catch (err) {
		console.error('Fout bij ophalen statuten:', err);
		throw error(500, 'De statuten konden niet worden opgehaald.');
	}
};

export const actions: Actions = {
	vervang_statuten: async ({ request, locals }) => {
		if (!heeftToegang(locals)) {
			return fail(403, { fout: 'Je hebt geen toegang tot deze actie.' });
		}

		const gegevens = await request.formData();
		const pdf = gegevens.get('pdf');

		if (!(pdf instanceof File) || pdf.size === 0) {
			return fail(400, { fout: 'Selecteer eerst een PDF-bestand.' });
		}

		if (pdf.type !== 'application/pdf') {
			return fail(400, { fout: 'Het bestand moet een PDF zijn.' });
		}

		try {
			const statuten = await locals.pb.collection('statuten').getFirstListItem('');

			await locals.pb.collection('statuten').update(statuten.id, {
				pdf
			});

			return { success: true };
		} catch (err) {
			console.error('Fout bij vervangen statuten:', err);
			return fail(500, { fout: 'De statuten konden niet worden vervangen.' });
		}
	}
};