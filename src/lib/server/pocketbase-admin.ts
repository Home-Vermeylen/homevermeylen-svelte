import PocketBase from 'pocketbase';
import { env } from '$env/dynamic/private';

export const maakPocketBaseAdmin = async () => {
	const email = env.POCKETBASE_ADMIN_EMAIL;
	const wachtwoord = env.POCKETBASE_ADMIN_PASSWORD;
	const pocketbaseUrl = env.VITE_PUBLIC_POCKETBASE_URL;

	if (!email || !wachtwoord || !pocketbaseUrl) {
		throw new Error(
			'PocketBase-beheergegevens ontbreken in de omgevingsvariabelen.'
		);
	}

	const pb = new PocketBase(pocketbaseUrl);

	await pb.admins.authWithPassword(email, wachtwoord);

	pb.autoCancellation(false);

	return pb;
};