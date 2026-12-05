<script lang="ts">
	import { onMount } from 'svelte';
	import { Toaster } from '$lib/components/ui/sonner';
	import { ModeWatcher } from 'mode-watcher';
	import { pwaAssetsHead } from 'virtual:pwa-assets/head';

	let { data, children } = $props();

	onMount(async () => {
		const { registerSW } = await import('virtual:pwa-register');

		registerSW({
			immediate: true,
			onRegisteredSW(swUrl, registration) {
				console.log('Service worker geregistreerd:', swUrl, registration);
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