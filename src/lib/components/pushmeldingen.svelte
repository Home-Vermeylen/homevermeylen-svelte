<script lang="ts">
	import { onMount } from 'svelte';
	import { Bell, BellRing } from 'lucide-svelte';
	import { toast } from 'svelte-sonner';

	import { Button } from '$lib/components/ui/button';
	import * as Dialog from '$lib/components/ui/dialog';

	let isPwa = $state(false);
	let open = $state(false);

	let activiteiten = $state(false);
	let augustjes = $state(false);

	let bezig = $state(false);

	onMount(() => {
	const standalone = window.matchMedia('(display-mode: standalone)').matches;

	const iosStandalone =
		'standalone' in navigator &&
		(navigator as Navigator & { standalone?: boolean }).standalone === true;

	// console.log('Pushmeldingen component geladen');
	// console.log('Standalone modus:', standalone);
	// console.log('iOS standalone:', iosStandalone);

	isPwa = standalone || iosStandalone;

	// console.log('isPwa ingesteld op:', isPwa);

	activiteiten = localStorage.getItem('push-activiteiten') === 'true';
	augustjes = localStorage.getItem('push-augustjes') === 'true';
});

	function urlBase64ToUint8Array(base64String: string) {
		const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
		const base64 = (base64String + padding)
			.replace(/-/g, '+')
			.replace(/_/g, '/');

		const rawData = window.atob(base64);
		const outputArray = new Uint8Array(rawData.length);

		for (let i = 0; i < rawData.length; ++i) {
			outputArray[i] = rawData.charCodeAt(i);
		}

		return outputArray;
	}

	async function wijzigInstelling(
		type: 'activiteiten' | 'augustjes',
		ingeschakeld: boolean
	) {
		if (bezig) return;

		const vorigeActiviteiten = activiteiten;
		const vorigeAugustjes = augustjes;

		if (type === 'activiteiten') {
			activiteiten = ingeschakeld;
		} else {
			augustjes = ingeschakeld;
		}

		if (!ingeschakeld && !activiteiten && !augustjes) {
			// Beide soorten meldingen zijn uitgeschakeld.
			// Het abonnement blijft bestaan, zodat de instellingen bewaard blijven.
		}

		if (!ingeschakeld && !vorigeActiviteiten && !vorigeAugustjes) return;

		bezig = true;

		try {
			if (ingeschakeld) {
				if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
					throw new Error('Pushmeldingen worden niet ondersteund door deze browser.');
				}

				if (!('Notification' in window)) {
					throw new Error('Meldingen worden niet ondersteund door deze browser.');
				}

				let toestemming = Notification.permission;

				if (toestemming !== 'granted') {
					toestemming = await Notification.requestPermission();
				}

				if (toestemming !== 'granted') {
					throw new Error('Je hebt geen toestemming gegeven voor meldingen.');
				}
			}

			const registratie = await navigator.serviceWorker.ready;
			let abonnement = await registratie.pushManager.getSubscription();

			if (ingeschakeld && !abonnement) {
				const publiekeSleutel = import.meta.env.VITE_PUBLIC_VAPID_PUBLIC_KEY;

				if (!publiekeSleutel) {
					throw new Error('De publieke VAPID-sleutel ontbreekt.');
				}

				abonnement = await registratie.pushManager.subscribe({
					userVisibleOnly: true,
					applicationServerKey: urlBase64ToUint8Array(publiekeSleutel)
				});
			}

			if (abonnement) {
				const response = await fetch('/api/push/subscribe', {
					method: 'POST',
					headers: {
						'Content-Type': 'application/json'
					},
					body: JSON.stringify({
						subscription: abonnement.toJSON(),
						activiteiten,
						augustjes
					})
				});

				if (!response.ok) {
					throw new Error('De meldingsinstellingen konden niet worden opgeslagen.');
				}
			}

			localStorage.setItem('push-activiteiten', String(activiteiten));
			localStorage.setItem('push-augustjes', String(augustjes));

			toast.success('Je meldingsinstellingen zijn opgeslagen.');
		} catch (error) {
			activiteiten = vorigeActiviteiten;
			augustjes = vorigeAugustjes;

			toast.error(
				error instanceof Error
					? error.message
					: 'Er ging iets mis bij het instellen van de meldingen.'
			);
		} finally {
			bezig = false;
		}
	}

    async function verstuurTestmelding() {
	try {
		const registratie = await navigator.serviceWorker.ready;
		const abonnement = await registratie.pushManager.getSubscription();

		if (!abonnement) {
			throw new Error('Er is geen actief pushabonnement gevonden.');
		}

		const response = await fetch('/api/push/test', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json'
			},
			body: JSON.stringify({
				endpoint: abonnement.endpoint
			})
		});

		if (!response.ok) {
			throw new Error('De testmelding kon niet worden verstuurd.');
		}

		toast.success('Testmelding verstuurd!');
	} catch (error) {
		toast.error(
			error instanceof Error
				? error.message
				: 'Er ging iets mis bij het versturen van de testmelding.'
		);
	}
}
</script>

{#if isPwa}
	<Button
		variant="ghost"
		size="icon"
		class="relative"
		aria-label="Meldingsinstellingen"
		title="Meldingsinstellingen"
		onclick={() => (open = true)}
	>
		{#if activiteiten || augustjes}
			<BellRing class="h-5 w-5" />
		{:else}
			<Bell class="h-5 w-5" />
		{/if}
	</Button>

	<Dialog.Root bind:open>
		<Dialog.Content class="sm:max-w-[425px]">
			<Dialog.Header>
				<Dialog.Title>Meldingen</Dialog.Title>
				<Dialog.Description>
					Kies welke meldingen je van Home Vermeylen wilt ontvangen.
				</Dialog.Description>
			</Dialog.Header>

			<div class="space-y-5 py-4">
				<label class="flex items-center justify-between gap-4">
					<div>
						<p class="font-medium">Activiteiten</p>
						<p class="text-sm text-muted-foreground">
							Ontvang een melding bij een nieuwe activiteit.
						</p>
					</div>

					<input
						type="checkbox"
						class="h-5 w-5 accent-primary"
						checked={activiteiten}
						disabled={bezig}
						onchange={(event) =>
							wijzigInstelling('activiteiten', event.currentTarget.checked)}
					/>
				</label>

				<label class="flex items-center justify-between gap-4">
					<div>
						<p class="font-medium">Augustjes</p>
						<p class="text-sm text-muted-foreground">
							Ontvang een melding bij een nieuw Augustje.
						</p>
					</div>

					<input
						type="checkbox"
						class="h-5 w-5 accent-primary"
						checked={augustjes}
						disabled={bezig}
						onchange={(event) =>
							wijzigInstelling('augustjes', event.currentTarget.checked)}
					/>
				</label>
			</div>

            <Button
	variant="outline"
	class="w-full"
	onclick={verstuurTestmelding}
>
	Testmelding versturen
</Button>

			<p class="text-xs text-muted-foreground">
				Je kunt deze instellingen op elk moment aanpassen. Meldingen zijn alleen
				beschikbaar wanneer je de geïnstalleerde app gebruikt.
			</p>
		</Dialog.Content>
	</Dialog.Root>
{/if}