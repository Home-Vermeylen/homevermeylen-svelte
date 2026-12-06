<script lang="ts">
	import { onMount } from 'svelte';
	import { Toaster } from '$lib/components/ui/sonner';
	import { ModeWatcher } from 'mode-watcher';
	import { pwaAssetsHead } from 'virtual:pwa-assets/head';
	import { toast } from 'svelte-sonner';

	let { data, children } = $props();

	onMount(async () => {
	const { registerSW } = await import('virtual:pwa-register');

	const updateSW = registerSW({
		immediate: true,

		onRegisteredSW(swUrl, registration) {
			console.log('Service worker geregistreerd:', swUrl, registration);
		},

		onNeedRefresh() {
			toast('Nieuwe versie beschikbaar!', {
				description: 'Er staat een update voor Home Vermeylen klaar.',
				duration: Infinity,
				action: {
					label: 'Nu vernieuwen',
					onClick: () => updateSW(true)
				}
			});
		},

		onRegisterError(error) {
			console.error('Service worker registratie mislukt:', error);
		}
	});
});
</script>

<ModeWatcher />

<svelte:head>
	{#if pwaAssetsHead.themeColor}
		<meta name="theme-color" content={pwaAssetsHead.themeColor.content} />
	{/if}

	{#each pwaAssetsHead.links.filter((link) => link.rel !== 'icon') as link}
	<link {...link} />
{/each}

	{#if import.meta.env.PROD}
		<script
			async
			src="https://cloud.umami.is/script.js"
			data-website-id="a628ad5e-8f36-43aa-8215-374451f852df"
		></script>
	{/if}
</svelte:head>

<Toaster richColors theme="dark" />

{#key data.url}
	{@render children?.()}
{/key}