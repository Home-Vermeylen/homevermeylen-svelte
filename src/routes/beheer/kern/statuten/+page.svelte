<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { Button } from '$lib/components/ui/button';
	import { Upload, FileText, LoaderCircle, ExternalLink } from 'lucide-svelte';

	let { data } = $props();

	let geselecteerdBestand = $state<File | null>(null);
	let bezig = $state(false);
	let foutmelding = $state('');
	let succesmelding = $state('');

	async function vervangStatuten() {
		if (!geselecteerdBestand || bezig) return;

		bezig = true;
		foutmelding = '';
		succesmelding = '';

		try {
			const gegevens = new FormData();
			gegevens.append('pdf', geselecteerdBestand);

			const response = await fetch('?/vervang_statuten', {
				method: 'POST',
				body: gegevens
			});

			const resultaat = await response.json();

			if (!response.ok || response.redirected || !resultaat?.success) {
				throw new Error(resultaat?.fout ?? 'De statuten konden niet worden vervangen.');
			}

			geselecteerdBestand = null;
			succesmelding = 'De statuten zijn succesvol vervangen.';

			await invalidateAll();
		} catch (error) {
			console.error('Fout bij vervangen statuten:', error);
			foutmelding =
				error instanceof Error
					? error.message
					: 'Er ging iets mis bij het vervangen van de statuten.';
		} finally {
			bezig = false;
		}
	}
</script>

<svelte:head>
	<title>Statuten beheren - Home Vermeylen</title>
</svelte:head>

<div class="flex flex-col gap-6 p-6">
	<div>
		<h1 class="text-3xl font-bold tracking-tight">Statuten</h1>
		<p class="text-muted-foreground">
			Beheer het PDF-bestand met de officiële statuten van Home Vermeylen.
		</p>
	</div>

	<div class="max-w-2xl rounded-xl border p-6">
		<div class="mb-5 flex items-center gap-3">
			<FileText class="size-8 text-muted-foreground" />
			<div>
				<h2 class="font-semibold">Huidige statuten</h2>
				<p class="text-sm text-muted-foreground">
					Dit bestand wordt op de publieke website weergegeven.
				</p>
			</div>
		</div>

		<a
			href="/statuten.pdf"
			target="_blank"
			rel="noopener noreferrer"
			class="mb-6 inline-flex items-center gap-2 text-sm text-primary underline"
		>
			<ExternalLink class="size-4" />
			Huidige statuten bekijken
		</a>

		<div class="flex flex-col gap-3">
			<label for="statuten-pdf" class="text-sm font-medium">
				Nieuw PDF-bestand selecteren
			</label>

			<input
				id="statuten-pdf"
				type="file"
				accept="application/pdf,.pdf"
				class="border-input bg-background w-full rounded-md border px-3 py-2 text-sm"
				onchange={(event) => {
					geselecteerdBestand = event.currentTarget.files?.[0] ?? null;
					foutmelding = '';
					succesmelding = '';
				}}
			/>

			{#if geselecteerdBestand}
				<p class="text-sm text-muted-foreground">
					Geselecteerd: {geselecteerdBestand.name}
				</p>
			{/if}

			{#if foutmelding}
				<p class="text-sm text-destructive">{foutmelding}</p>
			{/if}

			{#if succesmelding}
				<p class="text-sm text-green-600">{succesmelding}</p>
			{/if}

			<Button
				onclick={vervangStatuten}
				disabled={!geselecteerdBestand || bezig}
				class="w-fit"
			>
				{#if bezig}
					<LoaderCircle class="mr-2 size-4 animate-spin" />
					Bezig met uploaden...
				{:else}
					<Upload class="mr-2 size-4" />
					Statuten vervangen
				{/if}
			</Button>
		</div>
	</div>
</div>