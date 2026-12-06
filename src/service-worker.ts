/// <reference lib="webworker" />

import { cleanupOutdatedCaches, precacheAndRoute } from 'workbox-precaching';
import { registerRoute } from 'workbox-routing';
import { NetworkFirst } from 'workbox-strategies';

declare const self: ServiceWorkerGlobalScope & {
	__WB_MANIFEST: Array<{
		url: string;
		revision: string | null;
	}>;
};

// Bestaande caching behouden
cleanupOutdatedCaches();
precacheAndRoute(self.__WB_MANIFEST);
// Alleen de homepage offline beschikbaar houden
registerRoute(
	({ request, url }) => request.mode === 'navigate' && url.pathname === '/',
	new NetworkFirst({
		cacheName: 'home-page',
		networkTimeoutSeconds: 3,
		plugins: [
			{
				fetchDidSucceed: async ({ response }) => {
					if (response.status >= 500) {
						throw new Error('Server niet beschikbaar.');
					}

					return response;
				}
			}
		]
	})
);

// Bestaande updatewerking ondersteunen
self.addEventListener('message', (event) => {
	if (event.data?.type === 'SKIP_WAITING') {
		self.skipWaiting();
	}
});

// Pushmeldingen ontvangen
self.addEventListener('push', (event) => {
	if (!event.data) return;

	let melding: {
		title?: string;
		body?: string;
		url?: string;
		icon?: string;
		badge?: string;
	};

	try {
		melding = event.data.json();
	} catch {
		melding = {
			title: 'Home Vermeylen',
			body: event.data.text()
		};
	}

	const title = melding.title || 'Home Vermeylen';

	event.waitUntil(
		self.registration.showNotification(title, {
			body: melding.body || '',
			icon: melding.icon || '/pwa-192x192.png',
			badge: melding.badge || '/pwa-192x192.png',
			data: {
				url: melding.url || '/'
			}
		})
	);
});

// Bij het aanklikken van een melding de juiste pagina openen
self.addEventListener('notificationclick', (event) => {
	event.notification.close();

	const url = event.notification.data?.url || '/';

	event.waitUntil(
		self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
			for (const client of clients) {
				if ('focus' in client) {
					client.navigate(url);
					return client.focus();
				}
			}

			return self.clients.openWindow(url);
		})
	);
});

export {};