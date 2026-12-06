import { env } from '$env/dynamic/private';

export interface PushMelding {
	title: string;
	body: string;
	url: string;
}

export function getVapidPublicKey() {
	return import.meta.env.VITE_PUBLIC_VAPID_PUBLIC_KEY;
}

export async function verstuurPushmelding(
	subscription: Parameters<typeof import('web-push').sendNotification>[0],
	melding: PushMelding
) {
	// web-push dynamisch laden om ESM/CommonJS-importproblemen te vermijden.
	const webpushModule = await import('web-push');

	const webpush =
		(webpushModule as unknown as { default?: typeof import('web-push') }).default ??
		(webpushModule as unknown as typeof import('web-push'));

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