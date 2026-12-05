<script lang="ts">
	import {
		Crown,
		Users,
		Plus,
		ChevronDown,
		ChevronUp,
		Trash2,
		KeyRound,
		Copy
	} from 'lucide-svelte';
	import { enhance } from '$app/forms';

	let { data, form } = $props();

	let toevoegenOpen = $state(false);
	let overnemenOpen = $state(false);
	let overnameFuncties = $state<Record<string, string>>({});
	let geselecteerdeLeden = $state<Record<string, boolean>>({});

	$effect(() => {
		const vrijeFunctieIds = new Set(data.beschikbareFuncties.map((functie) => functie.id));

		for (const lid of data.overTeNemenLeden) {
			if (!lid.alAanwezig) {
				if (!(lid.id in overnameFuncties)) {
					overnameFuncties[lid.id] = vrijeFunctieIds.has(lid.huidigeFunctieId)
						? lid.huidigeFunctieId
						: '';
				}

				// Nieuwe leden staan standaard niet geselecteerd. Een bestaande handmatige
				// keuze wordt behouden wanneer de data opnieuw wordt geladen.
				if (!(lid.id in geselecteerdeLeden)) {
					geselecteerdeLeden[lid.id] = false;
				}
			}
		}
	});

	let verwijderenLid = $state<{
		id: string;
		naam: string;
	} | null>(null);

	let resettenLid = $state<{
		id: string;
		naam: string;
		functie: string;
	} | null>(null);

	const actieUrl = (actie: string) =>
		`?/${actie}&praesidium=${encodeURIComponent(data.geselecteerdPraesidiumId)}`;

	const wijzigAlleSelecties = (selecteren: boolean) => {
		for (const lid of data.overTeNemenLeden) {
			if (!lid.alAanwezig) {
				geselecteerdeLeden[lid.id] = selecteren;
			}
		}
	};
</script>

<svelte:head>
	<title>Praesidiumleden beheren - Home Vermeylen</title>
</svelte:head>

<div class="flex flex-col gap-6 p-6">
	<!-- Titel -->
	<div class="flex items-center gap-3">
		<Users class="size-8 text-muted-foreground" />
		<div>
			<h1 class="text-3xl font-bold tracking-tight">Praesidiumleden</h1>
			<p class="text-muted-foreground">
				Beheer de praesidiumleden van het geselecteerde academiejaar.
			</p>
		</div>
	</div>

	<!-- Academiejaar selecteren -->
	<section class="rounded-xl border p-4">
		<div class="flex flex-col gap-2">
			<label for="academiejaar" class="text-sm font-medium">
				Academiejaar beheren
			</label>

			<select
				id="academiejaar"
				value={data.geselecteerdPraesidiumId}
				onchange={(event) => {
					window.location.href = `?praesidium=${encodeURIComponent(event.currentTarget.value)}`;
				}}
				class="h-10 w-full rounded-md border bg-background px-3 text-sm sm:max-w-sm"
			>
				{#each data.academiejaren as jaar (jaar.id)}
					<option value={jaar.id}>
						{jaar.academiejaar}{jaar.actief ? ' (Actief)' : ' (Voorbereiding)'}
					</option>
				{/each}
			</select>

			<p class="text-sm text-muted-foreground">
				Je beheert momenteel academiejaar
				<strong>{data.geselecteerdAcademiejaar}</strong>.
			</p>
		</div>
	</section>

	<!-- Algemene meldingen -->
	{#if form?.message}
		<div class="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
			{form.message}
		</div>
	{/if}

	{#if form && 'verwijderFout' in form}
		<p class="text-red-600">{form.verwijderFout}</p>
	{/if}

	{#if form && 'resetFout' in form}
		<p class="text-red-600">{form.resetFout}</p>
	{/if}

	{#if form?.resetSuccess}
		<div class="rounded-lg border border-green-500/30 bg-green-500/10 p-3 text-sm text-green-700 dark:text-green-400">
			Het wachtwoord van <strong>{form.resetNaam}</strong> werd succesvol gereset.
		</div>
	{/if}

	{#if form?.overnemenSuccess}
		<div class="rounded-lg border border-green-500/30 bg-green-500/10 p-3 text-sm text-green-700 dark:text-green-400">
			<strong>{form.overnemenAantal} praesidiumleden</strong> werden succesvol overgenomen
			naar academiejaar <strong>{data.geselecteerdAcademiejaar}</strong>.
		</div>
	{/if}

	{#if form?.toevoegSuccess}
		<div class="rounded-lg border border-green-500/30 bg-green-500/10 p-3 text-sm text-green-700 dark:text-green-400">
			Het praesidiumlid werd succesvol toegevoegd.
		</div>
	{/if}

	<!-- Leden overnemen uit het actieve academiejaar -->
	{#if data.kanOvernemen}
		<section class="rounded-xl border p-4">
			<button
				type="button"
				class="flex w-full items-center justify-between gap-3 text-left"
				onclick={() => (overnemenOpen = !overnemenOpen)}
				aria-expanded={overnemenOpen}
			>
				<span class="flex items-center gap-2">
					<Copy class="size-5 text-primary" />
					<span class="text-lg font-semibold">Praesidiumleden overnemen</span>
				</span>

				{#if overnemenOpen}
					<ChevronUp class="size-5 text-muted-foreground" />
				{:else}
					<ChevronDown class="size-5 text-muted-foreground" />
				{/if}
			</button>

			{#if overnemenOpen}
				<div class="mt-4 border-t pt-4">
					<p class="mb-4 text-sm text-muted-foreground">
						Neem leden van academiejaar <strong>{data.bronAcademiejaar}</strong> over
						naar <strong>{data.geselecteerdAcademiejaar}</strong>.
						Bestaande leden worden automatisch overgeslagen. Je kan zelf kiezen welke leden
						je overneemt en welke functie ze krijgen.
					</p>

					{#if data.overTeNemenLeden.length === 0}
						<div class="rounded-lg bg-muted/50 p-4 text-sm text-muted-foreground">
							Er zijn geen praesidiumleden gevonden in het actieve academiejaar.
						</div>
					{:else}
						{@const nieuweLeden = data.overTeNemenLeden.filter((lid) => !lid.alAanwezig)}
						{@const aantalGeselecteerd = nieuweLeden.filter((lid) => geselecteerdeLeden[lid.id]).length}
						{@const selectieHeeftFuncties = nieuweLeden
							.filter((lid) => geselecteerdeLeden[lid.id])
							.every((lid) => Boolean(overnameFuncties[lid.id]))}

						{#if nieuweLeden.length === 0}
							<div class="rounded-lg bg-muted/50 p-4 text-sm text-muted-foreground">
								Alle leden van het actieve academiejaar zijn al aanwezig in dit academiejaar.
							</div>
						{:else}
							<form
								method="POST"
								action={actieUrl('overnemen')}
								use:enhance={() => {
										return async ({ result, update }) => {
											await update();
											if (result.type === 'success') {
												overnemenOpen = false;
											}
										};
									}}
								class="flex flex-col gap-4"
							>
								<div class="flex flex-wrap items-center justify-between gap-2">
									<p class="text-sm font-medium">
										{aantalGeselecteerd} van {nieuweLeden.length} leden geselecteerd
									</p>
									<div class="flex gap-2">
										<button
											type="button"
											onclick={() => wijzigAlleSelecties(true)}
											class="text-sm font-medium text-primary hover:underline"
										>
											Alles selecteren
										</button>
										<span class="text-muted-foreground">·</span>
										<button
											type="button"
											onclick={() => wijzigAlleSelecties(false)}
											class="text-sm font-medium text-primary hover:underline"
										>
											Selectie opheffen
										</button>
									</div>
								</div>

								<div class="divide-y rounded-lg border">
									{#each data.overTeNemenLeden as lid (lid.id)}
										{@const isGeselecteerd = Boolean(geselecteerdeLeden[lid.id])}
										{@const beschikbareFunctiesVoorLid = data.beschikbareFuncties.filter(
											(functie) =>
												!Object.entries(overnameFuncties).some(
													([andereLidId, gekozenFunctie]) =>
														andereLidId !== lid.id &&
														geselecteerdeLeden[andereLidId] &&
														gekozenFunctie === functie.id
												)
										)}

										<div class="flex flex-col gap-3 p-3 sm:flex-row sm:items-center">
											{#if !lid.alAanwezig}
												<input
													type="checkbox"
													checked={isGeselecteerd}
													onchange={(event) => {
														geselecteerdeLeden[lid.id] = event.currentTarget.checked;
													}}
													aria-label="Selecteer {lid.voornaam} {lid.familienaam}"
													class="size-4 shrink-0 accent-primary"
												/>
											{:else}
												<div class="w-4 shrink-0"></div>
											{/if}

											<div class="flex min-w-0 flex-1 items-center gap-3">
												<div
													class="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted font-semibold"
												>
													{#if lid.avatar}
														<img
															src={lid.avatar}
															alt="Profielfoto van {lid.voornaam} {lid.familienaam}"
															class="size-full object-cover"
														/>
													{:else}
														{lid.voornaam.charAt(0)}{lid.familienaam.charAt(0)}
													{/if}
												</div>

												<div class="min-w-0">
													<p class="truncate font-medium">
														{lid.voornaam} {lid.familienaam}
													</p>

													<p class="text-sm text-muted-foreground">
														Huidige functie: {lid.huidigeFunctie || 'Onbekend'}
													</p>

													{#if lid.studierichting}
														<p class="text-xs text-muted-foreground">
															{lid.studierichting}
														</p>
													{/if}

													{#if lid.woonplaats}
														<p class="text-xs text-muted-foreground">
															{lid.woonplaats}
														</p>
													{/if}

													{#if lid.alAanwezig}
														<p class="mt-1 text-xs font-medium text-green-600">
															Al aanwezig — wordt overgeslagen
														</p>
													{/if}
												</div>
											</div>

											{#if !lid.alAanwezig && isGeselecteerd}
												<input type="hidden" name="lidIds" value={lid.id} />

												<div class="flex flex-col gap-1 sm:w-56">
													<label
														for="functie-{lid.id}"
														class="text-xs font-medium text-muted-foreground"
													>
														Nieuwe functie
													</label>

													<select
														id="functie-{lid.id}"
														name="functie_{lid.id}"
														bind:value={overnameFuncties[lid.id]}
														required
														class="h-10 rounded-md border bg-background px-3 text-sm"
													>
														<option value="" disabled>Kies een functie</option>

														{#each beschikbareFunctiesVoorLid as functie (functie.id)}
															<option value={functie.id}>{functie.naam}</option>
														{/each}
													</select>
												</div>
											{:else if !lid.alAanwezig}
												<p class="text-sm text-muted-foreground sm:w-56">
													Niet geselecteerd
												</p>
											{/if}
										</div>
									{/each}
								</div>

								{#if aantalGeselecteerd > data.beschikbareFuncties.length}
									<p class="text-sm text-destructive">
										Er zijn niet genoeg vrije functies voor het aantal geselecteerde leden.
										Maak eerst voldoende functies vrij of selecteer minder leden.
									</p>
								{/if}

								<div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
									<p class="text-xs text-muted-foreground">
										Bestaande functieaccounts en wachtwoorden blijven behouden.
									</p>

									<button
										type="submit"
										disabled={
											aantalGeselecteerd === 0 ||
											aantalGeselecteerd > data.beschikbareFuncties.length ||
											!selectieHeeftFuncties
										}
										class="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:pointer-events-none disabled:opacity-50"
									>
										<Copy class="size-4" />
										Neem {aantalGeselecteerd} {aantalGeselecteerd === 1 ? 'lid' : 'leden'} over
									</button>
								</div>
							</form>
						{/if}
					{/if}
				</div>
			{/if}
		</section>
	{/if}

	<!-- Praesidiumlid toevoegen -->
	<section class="rounded-xl border p-4">
		<button
			type="button"
			class="flex w-full items-center justify-between gap-3 text-left"
			onclick={() => (toevoegenOpen = !toevoegenOpen)}
			aria-expanded={toevoegenOpen}
		>
			<span class="flex items-center gap-2">
				<Plus class="size-5 text-muted-foreground" />
				<span class="text-lg font-semibold">Praesidiumlid toevoegen</span>
			</span>

			{#if toevoegenOpen}
				<ChevronUp class="size-5 text-muted-foreground" />
			{:else}
				<ChevronDown class="size-5 text-muted-foreground" />
			{/if}
		</button>

		{#if toevoegenOpen}
			<div class="mt-4 border-t pt-4">
				{#if form && 'toevoegFout' in form}
					<p class="text-red-600">{form.toevoegFout}</p>
				{/if}

				<form
					method="POST"
					action={actieUrl('toevoegen')}
					use:enhance
					class="flex flex-col gap-4"
				>
					<div class="grid gap-4 sm:grid-cols-2">
						<div class="flex flex-col gap-2">
							<label for="voornaam" class="text-sm font-medium">Voornaam</label>
							<input
								id="voornaam"
								name="voornaam"
								type="text"
								required
								class="h-10 rounded-md border bg-background px-3 text-sm"
								placeholder="Voornaam"
							/>
						</div>

						<div class="flex flex-col gap-2">
							<label for="familienaam" class="text-sm font-medium">Familienaam</label>
							<input
								id="familienaam"
								name="familienaam"
								type="text"
								required
								class="h-10 rounded-md border bg-background px-3 text-sm"
								placeholder="Familienaam"
							/>
						</div>
					</div>

					<div class="flex flex-col gap-2">
						<label for="functie" class="text-sm font-medium">Functie</label>
						<select
							id="functie"
							name="functie"
							required
							class="h-10 rounded-md border bg-background px-3 text-sm"
						>
							<option value="" disabled selected>Kies een functie</option>

							{#each data.beschikbareFuncties as functie (functie.id)}
								<option value={functie.id}>{functie.naam}</option>
							{/each}
						</select>

						{#if data.beschikbareFuncties.length === 0}
							<p class="text-sm text-muted-foreground">
								Alle functies zijn al aan een praesidiumlid gekoppeld.
							</p>
						{/if}
					</div>

					<div>
						<button
							type="submit"
							disabled={data.beschikbareFuncties.length === 0}
							class="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:pointer-events-none disabled:opacity-50"
						>
							<Plus class="size-4" />
							Praesidiumlid toevoegen
						</button>
					</div>
				</form>
			</div>
		{/if}
	</section>

	<!-- Bestaande praesidiumleden -->
	<section class="overflow-hidden rounded-xl border">
		{#each data.praesidiumleden as lid, index (lid.id)}
			<div
				class="flex flex-wrap items-center justify-between gap-3 p-4"
				class:border-b={index !== data.praesidiumleden.length - 1}
			>
				<div class="flex items-center gap-3">
					<div
						class="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted font-semibold"
					>
						{#if lid.avatar}
							<img
								src={lid.avatar}
								alt="Profielfoto van {lid.voornaam} {lid.familienaam}"
								class="size-full object-cover"
							/>
						{:else}
							{lid.voornaam.charAt(0)}{lid.familienaam.charAt(0)}
						{/if}
					</div>

					<div>
						<p class="font-medium">
							{lid.voornaam} {lid.familienaam}
						</p>
						<p class="text-sm text-muted-foreground">{lid.functie}</p>
					</div>
				</div>

				<div class="flex items-center gap-2">
					<!-- Wachtwoord resetten -->
					<button
						type="button"
						onclick={() =>
							(resettenLid = {
								id: lid.id,
								naam: `${lid.voornaam} ${lid.familienaam}`,
								functie: lid.functie
							})}
						class="inline-flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
						title="Wachtwoord resetten"
						aria-label="Wachtwoord van {lid.functie} resetten"
					>
						<KeyRound class="size-4" />
					</button>

					<!-- Keizerstatus -->
					<form method="POST" action={actieUrl('keizer')} use:enhance>
						<input type="hidden" name="lidId" value={lid.id} />

						<button
							type="submit"
							class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium transition-colors hover:bg-muted"
							class:text-amber-700={lid.keizer}
							class:dark:text-amber-400={lid.keizer}
							class:text-muted-foreground={!lid.keizer}
							title={lid.keizer ? 'Keizer-status uitschakelen' : 'Keizer-status inschakelen'}
						>
							<Crown class="size-4" />
							{lid.keizer ? 'Keizer' : 'Geen keizer'}
						</button>
					</form>

					<!-- Verwijderen -->
					<button
						type="button"
						onclick={() =>
							(verwijderenLid = {
								id: lid.id,
								naam: `${lid.voornaam} ${lid.familienaam}`
							})}
						class="inline-flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
						title="Praesidiumlid verwijderen"
						aria-label="Praesidiumlid {lid.voornaam} {lid.familienaam} verwijderen"
					>
						<Trash2 class="size-4" />
					</button>
				</div>
			</div>
		{:else}
			<div class="p-8 text-center text-muted-foreground">
				Er zijn nog geen praesidiumleden voor academiejaar
				{data.geselecteerdAcademiejaar}.
			</div>
		{/each}
	</section>
</div>

<!-- Modal: wachtwoord resetten -->
{#if resettenLid}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
		role="presentation"
		onclick={(event) => {
			if (event.target === event.currentTarget) resettenLid = null;
		}}
		onkeydown={(event) => {
			if (event.key === 'Escape') resettenLid = null;
		}}
	>
		<div
			class="w-full max-w-md rounded-xl border bg-background p-6 shadow-lg"
			role="dialog"
			aria-modal="true"
			aria-labelledby="reset-titel"
			aria-describedby="reset-beschrijving"
		>
			<h2 id="reset-titel" class="text-lg font-semibold">
				Wachtwoord resetten?
			</h2>

			<p id="reset-beschrijving" class="mt-2 text-sm text-muted-foreground">
				Ben je zeker dat je het wachtwoord van <strong>{resettenLid.functie}</strong>
				wilt resetten naar het standaardwachtwoord van academiejaar
				<strong>{data.geselecteerdAcademiejaar}</strong>?
			</p>

			<p class="mt-3 text-sm text-muted-foreground">
				Het huidige wachtwoord wordt onmiddellijk vervangen.
			</p>

			<div class="mt-6 flex justify-end gap-3">
				<button
					type="button"
					onclick={() => (resettenLid = null)}
					class="inline-flex h-10 items-center justify-center rounded-md border px-4 text-sm font-medium transition-colors hover:bg-muted"
				>
					Annuleren
				</button>

				<form
					method="POST"
					action={actieUrl('wachtwoordResetten')}
					use:enhance={() => {
						return async ({ update }) => {
							await update();
							resettenLid = null;
						};
					}}
				>
					<input type="hidden" name="lidId" value={resettenLid.id} />

					<button
						type="submit"
						class="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
					>
						<KeyRound class="size-4" />
						Reset wachtwoord
					</button>
				</form>
			</div>
		</div>
	</div>
{/if}

<!-- Modal: praesidiumlid verwijderen -->
{#if verwijderenLid}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
		role="presentation"
		onclick={(event) => {
			if (event.target === event.currentTarget) verwijderenLid = null;
		}}
		onkeydown={(event) => {
			if (event.key === 'Escape') verwijderenLid = null;
		}}
	>
		<div
			class="w-full max-w-md rounded-xl border bg-background p-6 shadow-lg"
			role="dialog"
			aria-modal="true"
			aria-labelledby="verwijder-titel"
			aria-describedby="verwijder-beschrijving"
		>
			<h2 id="verwijder-titel" class="text-lg font-semibold">
				Praesidiumlid verwijderen?
			</h2>

			<p id="verwijder-beschrijving" class="mt-2 text-sm text-muted-foreground">
				Ben je zeker dat je <strong>{verwijderenLid.naam}</strong> wilt verwijderen uit
				academiejaar <strong>{data.geselecteerdAcademiejaar}</strong>?
			</p>

			<div class="mt-6 flex justify-end gap-3">
				<button
					type="button"
					onclick={() => (verwijderenLid = null)}
					class="inline-flex h-10 items-center justify-center rounded-md border px-4 text-sm font-medium transition-colors hover:bg-muted"
				>
					Annuleren
				</button>

				<form
					method="POST"
					action={actieUrl('verwijderen')}
					use:enhance={() => {
						return async ({ update }) => {
							await update();
							verwijderenLid = null;
						};
					}}
				>
					<input type="hidden" name="lidId" value={verwijderenLid.id} />

					<button
						type="submit"
						class="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-destructive px-4 text-sm font-medium text-destructive-foreground transition-colors hover:bg-destructive/90"
					>
						<Trash2 class="size-4" />
						Verwijderen
					</button>
				</form>
			</div>
		</div>
	</div>
{/if}
