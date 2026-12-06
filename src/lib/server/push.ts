import { env } from '$env/dynamic/private';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const webpush = require('web-push') as typeof import('web-push');

export interface PushMelding {
	title: string;
	body: string;
	url: string;
}

export function getVapidPublicKey() {
	return import.meta.env.VITE_PUBLIC_VAPID_PUBLIC_KEY;
}

export async function verstuurPushmelding(
	subscription: Parameters<typeof webpush.sendNotification>[0],
	melding: PushMelding
) {
	const publicKey = getVapidPublicKey();
	const privateKey = env.VAPID_PRIVATE_KEY;

	if (!publicKey || !privateKey) {
		throw new Error('De VAPID-sleutels zijn niet correct geconfigureerd.');
	}

	webpush.setVapidDetails(
		'https://homevermeylen.org',
		publicKey,
		privateKey
	);

	return webpush.sendNotification(subscription, JSON.stringify(melding));
}