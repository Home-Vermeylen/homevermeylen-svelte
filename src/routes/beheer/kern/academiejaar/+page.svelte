<script lang="ts">
	import { enhance } from '$app/forms';
	import * as Card from '$lib/components/ui/card';
	import {
		GraduationCap,
		KeyRound,
		Plus,
		Trash2,
		Check
	} from 'lucide-svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';

	import type { PageData } from './$types';

	interface Props {
		data: PageData;
		form?: {
			success?: boolean;
			error?: string;
			aanmaakSuccess?: boolean;
			aanmaakFout?: string;
			aangemaaktAcademiejaar?: string;
			verwijderSuccess?: boolean;
			verwijderFout?: string;
			verwijderdAcademiejaar?: string;
			tabletResetSuccess?: boolean;
			tabletResetFout?: string;
			activatieSuccess?: boolean;
			activatieFout?: string;
			geactiveerdAcademiejaar?: string;
		} | null;
	}

	let { data, form }: Props = $props();

	let wachtwoordTonen = $state(false);
	let nieuwAcademiejaar = $state('');

	let verwijderenAcademiejaar = $state<{
		id: string;
		academiejaar: string;
	} | null>(null);

	let activerenAcademiejaar = $state<{
		id: string;
		academiejaar: string;
	} | null>(null);

	$effect(() => {
		if (form?.verwijderSuccess) {
			verwijderenAcademiejaar = null;
		}

		if (form?.activatieSuccess) {
			activerenAcademiejaar = null;
		}
	});

	$effect(() => {
		if (!nieuwAcademiejaar) {
			nieuwAcademiejaar = data.volgendAcademiejaar;
		}
	});

	function wijzigAcademiejaar(event: Event) {
		const select = event.currentTarget as HTMLSelectElement;
		window.location.href = `?praesidium=${encodeURIComponent(select.value)}`;
	}
</script>

<svelte:head>
	<title>Academiejaar beheren</title>
</svelte:head>

<div class="flex flex-col gap-6">
	<!-- Paginaheader -->
	<div class="flex items-center gap-3">
		<GraduationCap class="h-8 w-8" />
		<div>
			<h1 class="text-3xl font-semibold tracking-tight">Academiejaar beheren</h1>
			<p class="text-muted-foreground">
				Instellingen voor academiejaar {data.academiejaar}.
			</p>
		</div>
	</div>

	{#if form?.activatieSuccess}
		<p class="rounded-md border border-green-600/30 bg-green-600/10 p-3 text-sm text-green-700">
			Academiejaar {form.geactiveerdAcademiejaar} is succesvol geactiveerd.
		</p>
	{/if}

	<div class="flex flex-col gap-2">
		<Label for="academiejaarSelectie">Academiejaar beheren</Label>
		<select
			id="academiejaarSelectie"
			class="h-10 w-full max-w-xs rounded-md border bg-background px-3 text-sm"
			value={data.geselecteerdPraesidiumId}
			onchange={wijzigAcademiejaar}
		>
			{#each data.academiejaren as jaar}
				<option value={jaar.id}>
					{jaar.academiejaar}{jaar.actief ? ' (Actief)' : ' (Voorbereiding)'}
				</option>
			{/each}
		</select>
	</div>

	<!-- Twee kaarten naast elkaar op grotere schermen -->
	<div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
		<!-- Standaardwachtwoord -->
		<Card.Root class="w-full">
			<Card.Header>
				<Card.Title class="flex items-center gap-2">
					<KeyRound class="h-5 w-5" />
					Standaardwachtwoord
				</Card.Title>
				<Card.Description>
					Stel het standaardwachtwoord in dat gebruikt wordt bij het aanmaken of
					resetten van functieaccounts voor dit academiejaar.
				</Card.Description>
			</Card.Header>

			<Card.Content>
				{#if form?.success}
					<p class="mb-4 text-sm text-green-600">
						Het standaardwachtwoord is succesvol opgeslagen.
					</p>
				{/if}

				{#if form?.error}
					<p class="mb-4 text-sm text-destructive">{form.error}</p>
				{/if}

				<form method="POST" action="?/opslaan" use:enhance class="flex flex-col gap-4">
					<input
						type="hidden"
						name="praesidiumId"
						value={data.geselecteerdPraesidiumId}
					/>

					{#if data.standaardwachtwoordIngesteld}
						<div class="flex flex-col gap-2">
							<Label for="oudWachtwoord">Oud wachtwoord</Label>
							<Input
								id="oudWachtwoord"
								name="oudWachtwoord"
								type={wachtwoordTonen ? 'text' : 'password'}
								required
								autocomplete="current-password"
							/>
						</div>
					{/if}

					<div class="flex flex-col gap-2">
						<Label for="nieuwWachtwoord">Nieuw wachtwoord</Label>
						<Input
							id="nieuwWachtwoord"
							name="nieuwWachtwoord"
							type={wachtwoordTonen ? 'text' : 'password'}
							minlength={8}
							required
							autocomplete="new-password"
						/>
						<p class="text-xs text-muted-foreground">Minstens 8 tekens.</p>
					</div>

					<div class="flex flex-col gap-2">
						<Label for="herhaalWachtwoord">Herhaal nieuw wachtwoord</Label>
						<Input
							id="herhaalWachtwoord"
							name="herhaalWachtwoord"
							type={wachtwoordTonen ? 'text' : 'password'}
							minlength={8}
							required
							autocomplete="new-password"
						/>
					</div>

					<Button
						type="button"
						variant="outline"
						onclick={() => (wachtwoordTonen = !wachtwoordTonen)}
					>
						{wachtwoordTonen ? 'Verbergen' : 'Tonen'}
					</Button>

					<Button type="submit">
						Standaardwachtwoord {data.standaardwachtwoordIngesteld ? 'wijzigen' : 'instellen'}
					</Button>
				</form>

				{#if data.standaardwachtwoordIngesteld}
					<p class="mt-4 text-sm text-muted-foreground">
						Er is al een standaardwachtwoord ingesteld voor dit academiejaar.
						Je kunt het hierboven vervangen.
					</p>
				{:else}
					<p class="mt-4 text-sm text-muted-foreground">
						Er is nog geen standaardwachtwoord ingesteld voor dit academiejaar.
					</p>
				{/if}

				<!-- Tabletaccount -->
				<div class="mt-6 border-t pt-5">
					<h3 class="font-medium">Tabletaccount</h3>
					<p class="mt-1 mb-3 text-sm text-muted-foreground">
						Reset het wachtwoord van de homeraadtablet naar het standaardwachtwoord
						van het actieve academiejaar.
					</p>

					{#if form?.tabletResetSuccess}
						<p class="mb-3 text-sm text-green-600">
							Het Tablet-wachtwoord is succesvol gereset.
						</p>
					{/if}

					{#if form?.tabletResetFout}
						<p class="mb-3 text-sm text-destructive">
							{form.tabletResetFout}
						</p>
					{/if}

					<form method="POST" action="?/tabletWachtwoordResetten" use:enhance>
						<Button type="submit" variant="outline">
							<KeyRound class="mr-2 h-4 w-4" />
							Tablet-wachtwoord resetten
						</Button>
					</form>
				</div>
			</Card.Content>
		</Card.Root>

		<!-- Nieuw academiejaar -->
		<Card.Root class="w-full">
			<Card.Header>
				<Card.Title class="flex items-center gap-2">
					<Plus class="h-5 w-5" />
					Nieuw academiejaar aanmaken
				</Card.Title>
				<Card.Description>
					Maak alvast een nieuw academiejaar aan. Het huidige academiejaar blijft
					actief totdat je het nieuwe later activeert.
				</Card.Description>
			</Card.Header>

			<Card.Content>
				{#if form?.aanmaakSuccess}
					<p class="mb-4 text-sm text-green-600">
						Academiejaar {form.aangemaaktAcademiejaar} is succesvol aangemaakt.
						Het is nog niet actief.
					</p>
				{/if}

				{#if form?.aanmaakFout}
					<p class="mb-4 text-sm text-destructive">{form.aanmaakFout}</p>
				{/if}

				<form method="POST" action="?/aanmaken" use:enhance class="flex flex-col gap-4">
					<div class="flex flex-col gap-2">
						<Label for="academiejaar">Academiejaar</Label>
						<Input
							id="academiejaar"
							name="academiejaar"
							bind:value={nieuwAcademiejaar}
							placeholder="2027-2028"
							required
						/>
						<p class="text-xs text-muted-foreground">
							Het volgende academiejaar wordt automatisch voorgesteld. Je kunt dit aanpassen.
						</p>
					</div>

					<Button type="submit">
						<Plus class="mr-2 h-4 w-4" />
						Academiejaar aanmaken
					</Button>
				</form>
			</Card.Content>
		</Card.Root>
	</div>

	<!-- Academiejaren -->
	<Card.Root class="w-full">
		<Card.Header>
			<Card.Title>Academiejaren</Card.Title>
			<Card.Description>
				Beheer het actieve en de toekomstige academiejaren.
			</Card.Description>
		</Card.Header>

		<Card.Content>
			<div class="flex flex-col gap-3">
				{#each data.academiejaren as jaar}
					<div class="flex items-center justify-between gap-3 rounded-lg border p-4">
						<div>
							<p class="font-medium">{jaar.academiejaar}</p>

							{#if jaar.actief}
								<p class="text-sm text-muted-foreground">Actief academiejaar</p>
							{:else}
								<p class="text-sm text-muted-foreground">Voorbereiding</p>
							{/if}
						</div>

						{#if !jaar.actief}
							<div class="flex flex-wrap gap-2">
								<Button
									type="button"
									onclick={() =>
										(activerenAcademiejaar = {
											id: jaar.id,
											academiejaar: jaar.academiejaar
										})}
								>
									<Check class="mr-2 h-4 w-4" />
									Activeren
								</Button>

								<Button
									type="button"
									variant="destructive"
									onclick={() =>
										(verwijderenAcademiejaar = {
											id: jaar.id,
											academiejaar: jaar.academiejaar
										})}
								>
									<Trash2 class="mr-2 h-4 w-4" />
									Verwijderen
								</Button>
							</div>
						{/if}
					</div>
				{/each}
			</div>
		</Card.Content>
	</Card.Root>

	<!-- Verwijderbevestiging -->
	{#if verwijderenAcademiejaar}
		<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
			<Card.Root class="w-full max-w-md">
				<Card.Header>
					<Card.Title>Academiejaar verwijderen</Card.Title>
					<Card.Description>
						Weet je zeker dat je academiejaar
						<strong>{verwijderenAcademiejaar.academiejaar}</strong>
						wilt verwijderen?
					</Card.Description>
				</Card.Header>

				<Card.Content>
					<p class="text-sm text-muted-foreground">
						Deze actie kan niet ongedaan worden.
					</p>

					{#if form?.verwijderFout}
						<p class="mt-4 text-sm text-destructive">
							{form.verwijderFout}
						</p>
					{/if}
				</Card.Content>

				<Card.Footer class="flex justify-end gap-2">
					<Button
						type="button"
						variant="outline"
						onclick={() => (verwijderenAcademiejaar = null)}
					>
						Annuleren
					</Button>

					<form method="POST" action="?/verwijderen" use:enhance>
						<input
							type="hidden"
							name="praesidiumId"
							value={verwijderenAcademiejaar.id}
						/>

						<Button type="submit" variant="destructive">
							<Trash2 class="mr-2 h-4 w-4" />
							Verwijderen
						</Button>
					</form>
				</Card.Footer>
			</Card.Root>
		</div>
	{/if}

	<!-- Activatiebevestiging -->
	{#if activerenAcademiejaar}
		<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
			<Card.Root class="w-full max-w-md">
				<Card.Header>
					<Card.Title>Academiejaar activeren</Card.Title>
					<Card.Description>
						Weet je zeker dat je academiejaar
						<strong>{activerenAcademiejaar.academiejaar}</strong>
						wilt activeren?
					</Card.Description>
				</Card.Header>

				<Card.Content>
					<p class="text-sm text-muted-foreground">
						Het huidige actieve academiejaar wordt vervangen. De website zal
						vanaf dan het nieuwe academiejaar gebruiken.
					</p>

					{#if form?.activatieFout}
						<p class="mt-4 text-sm text-destructive">
							{form.activatieFout}
						</p>
					{/if}
				</Card.Content>

				<Card.Footer class="flex justify-end gap-2">
					<Button
						type="button"
						variant="outline"
						onclick={() => (activerenAcademiejaar = null)}
					>
						Annuleren
					</Button>

					<form method="POST" action="?/activeren" use:enhance>
						<input
							type="hidden"
							name="praesidiumId"
							value={activerenAcademiejaar.id}
						/>

						<Button type="submit">
							<Check class="mr-2 h-4 w-4" />
							Bevestigen
						</Button>
					</form>
				</Card.Footer>
			</Card.Root>
		</div>
	{/if}
</div>