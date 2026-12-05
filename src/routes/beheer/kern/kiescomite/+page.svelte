<script lang="ts">
	import { Users, UserPlus, Trash2, ChevronDown, ChevronUp, UserRound } from 'lucide-svelte';
	import { enhance } from '$app/forms';
    import { Button } from '$lib/components/ui/button';

	let { data, form } = $props();
	let toevoegenOpen = $state(false);
</script>

<svelte:head>
	<title>Kiescomité beheren | Home Vermeylen</title>
</svelte:head>

<div class="space-y-8">
	<!-- Paginaheader -->
	<div class="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
		<div>
			<div class="mb-2 flex items-center gap-2 text-sm text-gray-500">
				<Users size={17} />
				<span>Kernbeheer</span>
			</div>
			<h1 class="text-3xl font-bold tracking-tight text-gray-900">Kiescomité</h1>
			<p class="mt-2 max-w-2xl text-sm leading-6 text-gray-500">
				Beheer wie deel uitmaakt van het kiescomité. Je kunt bestaande praesidiumleden
	toevoegen of uit het kiescomité verwijderen.
			</p>
		</div>

		<Button onclick={() => (toevoegenOpen = !toevoegenOpen)}>
	<UserPlus class="mr-2 size-4" />
	{toevoegenOpen ? 'Toevoegen sluiten' : 'Lid toevoegen'}
	{#if toevoegenOpen}
		<ChevronUp class="ml-2 size-4" />
	{:else}
		<ChevronDown class="ml-2 size-4" />
	{/if}
</Button>
	</div>

	<!-- Meldingen -->
	{#if form?.fout}
		<div class="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
			{form.fout}
		</div>
	{/if}

	{#if form?.toevoegSuccess}
		<div class="rounded-xl border border-green-200 bg-green-50 px-5 py-4 text-sm text-green-700">
			Het lid werd succesvol toegevoegd aan het kiescomité.
		</div>
	{/if}

	{#if form?.verwijderSuccess}
		<div class="rounded-xl border border-green-200 bg-green-50 px-5 py-4 text-sm text-green-700">
			Het lid werd verwijderd uit het kiescomité.
		</div>
	{/if}

	<!-- Toevoegpaneel -->
	{#if toevoegenOpen}
		<section class="overflow-hidden rounded-2xl border border-blue-200 bg-white shadow-sm">
			<div class="border-b border-blue-100 bg-blue-50/60 px-6 py-5">
				<div class="flex items-center gap-3">
					<div class="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
						<UserPlus size={21} />
					</div>
					<div>
						<h2 class="font-semibold text-gray-900">Nieuw lid toevoegen</h2>
						<p class="mt-1 text-sm text-gray-500">
							Selecteer een bestaand praesidiumlid.
						</p>
					</div>
				</div>
			</div>

			<div class="p-6">
				{#if data.beschikbareLeden.length > 0}
					<form
						method="POST"
						action="?/toevoegen"
						use:enhance
						class="flex flex-col gap-4 sm:flex-row sm:items-end"
					>
						<div class="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
	<div class="min-w-0">
		<label for="lidId" class="mb-2 block text-sm font-medium">
			Praesidiumlid
		</label>

		<select
			id="lidId"
			name="lidId"
			required
			class="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
		>
			<option value="">Selecteer een praesidiumlid</option>
			{#each data.beschikbareLeden as lid (lid.id)}
				<option value={lid.id}>
					{lid.voornaam} {lid.familienaam}{#if lid.functieNaam} — {lid.functieNaam}{/if}
				</option>
			{/each}
		</select>
	</div>

	<Button type="submit" class="h-10 shrink-0">
		<UserPlus class="mr-2 size-4" />
		Toevoegen
	</Button>
</div>
					</form>
				{:else}
					<div class="rounded-xl bg-gray-50 px-5 py-6 text-center">
						<p class="font-medium text-gray-700">Geen beschikbare leden</p>
						<p class="mt-1 text-sm text-gray-500">
							Alle praesidiumleden maken al deel uit van het kiescomité.
						</p>
					</div>
				{/if}
			</div>
		</section>
	{/if}

	<!-- Ledenoverzicht -->
	<section class="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
		<div class="flex flex-col justify-between gap-3 border-b border-gray-200 px-6 py-5 sm:flex-row sm:items-center">
			<div>
				<h2 class="text-lg font-semibold text-gray-900">Huidige leden</h2>
				<p class="mt-1 text-sm text-gray-500">
					Personen die momenteel deel uitmaken van het kiescomité.
				</p>
			</div>
			<span class="inline-flex w-fit items-center rounded-full bg-blue-50 px-3 py-1.5 text-sm font-semibold text-blue-700">
				{data.leden.length} {data.leden.length === 1 ? 'lid' : 'leden'}
			</span>
		</div>

		{#if data.leden.length > 0}
			<div class="divide-y divide-gray-100">
				{#each data.leden as lid (lid.id)}
					<div class="flex items-center justify-between gap-4 px-6 py-5 transition hover:bg-gray-50/70">
						<div class="flex min-w-0 items-center gap-4">
							<div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-700">
								<UserRound size={21} />
							</div>

							<div class="min-w-0">
								<p class="truncate font-semibold text-gray-900">
									{lid.voornaam} {lid.familienaam}
								</p>
								{#if lid.functieNaam}
									<p class="mt-1 text-sm text-gray-500">{lid.functieNaam}</p>
								{/if}
							</div>
						</div>

						<form method="POST" action="?/verwijderen" use:enhance>
							<input type="hidden" name="lidId" value={lid.id} />
							<button
								type="submit"
								title="Verwijderen uit kiescomité"
								class="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
							>
								<Trash2 size={17} />
								<span class="hidden sm:inline">Verwijderen</span>
							</button>
						</form>
					</div>
				{/each}
			</div>
		{:else}
			<div class="px-6 py-16 text-center">
				<div class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
					<Users size={30} />
				</div>
				<h3 class="font-semibold text-gray-900">Nog geen kiescomitéleden</h3>
				<p class="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
					Het kiescomité is momenteel leeg. Voeg via de knop hierboven een praesidiumlid toe
					om te beginnen.
				</p>
				<button
					type="button"
					onclick={() => (toevoegenOpen = true)}
					class="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800"
				>
					<UserPlus size={18} />
					Eerste lid toevoegen
				</button>
			</div>
		{/if}
	</section>
</div>