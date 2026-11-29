<script lang="ts">
	import * as Card from '$lib/components/ui/card';
	import { Button } from '$lib/components/ui/button';
	import { Badge } from '$lib/components/ui/badge';
	import { Plus, Pencil, Eye, EyeOff, GripVertical, Trash2 } from 'lucide-svelte';
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import SponsorsModal from './sponsorsmodal.svelte';

	let { data } = $props();

	let modalOpen = $state(false);
	let geselecteerdeSponsor = $state<any | undefined>(undefined);
	let sponsors = $state<typeof data.sponsors>([]);

	let versleepteSponsorId = $state<string | null>(null);
	let opslaanVolgorde = $state(false);

	$effect(() => {
		sponsors = [...data.sponsors];
	});

	function nieuweSponsor() {
		geselecteerdeSponsor = undefined;
		modalOpen = true;
	}

	function bewerkSponsor(sponsor: any) {
		geselecteerdeSponsor = sponsor;
		modalOpen = true;
	}

	function sluitModal() {
		modalOpen = false;
		geselecteerdeSponsor = undefined;
	}

	function versleepStart(event: DragEvent, sponsorId: string) {
		versleepteSponsorId = sponsorId;

		if (event.dataTransfer) {
			event.dataTransfer.effectAllowed = 'move';
			event.dataTransfer.setData('text/plain', sponsorId);
		}
	}

	function versleepBoven(event: DragEvent) {
		event.preventDefault();

		if (event.dataTransfer) {
			event.dataTransfer.dropEffect = 'move';
		}
	}

	function laatLos(event: DragEvent, doelSponsorId: string) {
		event.preventDefault();

		if (!versleepteSponsorId || versleepteSponsorId === doelSponsorId) {
			return;
		}

		const oudeIndex = sponsors.findIndex(
			(sponsor) => sponsor.id === versleepteSponsorId
		);

		const nieuweIndex = sponsors.findIndex(
			(sponsor) => sponsor.id === doelSponsorId
		);

		if (oudeIndex === -1 || nieuweIndex === -1) {
			return;
		}

		const nieuweSponsors = [...sponsors];
		const [verplaatsteSponsor] = nieuweSponsors.splice(oudeIndex, 1);
		nieuweSponsors.splice(nieuweIndex, 0, verplaatsteSponsor);

		sponsors = nieuweSponsors;
		versleepteSponsorId = null;

		void bewaarVolgorde();
	}

	function versleepStop() {
		versleepteSponsorId = null;
	}

	async function bewaarVolgorde() {
		if (opslaanVolgorde) return;

		opslaanVolgorde = true;

		const oudeVolgorde = [...data.sponsors];

		try {
			const response = await fetch('?/wijzig_volgorde', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/x-www-form-urlencoded'
				},
				body: new URLSearchParams({
					volgorde: JSON.stringify(sponsors.map((sponsor) => sponsor.id))
				})
			});

			if (!response.ok || response.redirected) {
				throw new Error('Opslaan van de volgorde is mislukt.');
			}

			await invalidateAll();
		} catch (error) {
			console.error('Fout bij opslaan sponsorvolgorde:', error);
			sponsors = oudeVolgorde;
			alert('De nieuwe volgorde kon niet worden opgeslagen.');
		} finally {
			opslaanVolgorde = false;
		}
	}

    	async function wijzigStatusSponsor(sponsorId: string) {
		const response = await fetch('?/wijzig_status_sponsor', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/x-www-form-urlencoded'
			},
			body: new URLSearchParams({
				id: sponsorId
			})
		});

		if (!response.ok || response.redirected) {
			alert('De sponsorstatus kon niet worden gewijzigd.');
			return;
		}

		await invalidateAll();
	}

    async function verwijderSponsor(sponsorId: string, sponsorNaam: string) {
	if (!confirm(`Ben je zeker dat je sponsor "${sponsorNaam}" wilt verwijderen? Deze actie kan niet ongedaan worden gemaakt.`)) {
		return;
	}

	try {
		const response = await fetch('?/verwijder_sponsor', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/x-www-form-urlencoded'
			},
			body: new URLSearchParams({
				id: sponsorId
			})
		});

		if (!response.ok || response.redirected) {
			throw new Error('Verwijderen mislukt.');
		}

		await invalidateAll();
	} catch (error) {
		console.error('Fout bij verwijderen sponsor:', error);
		alert('De sponsor kon niet worden verwijderd.');
	}
}
</script>

<svelte:head>
	<title>Sponsors beheren - Home Vermeylen</title>
</svelte:head>

<div class="flex flex-col gap-6 p-6">
	<div class="flex flex-wrap items-center justify-between gap-4">
		<div>
			<h1 class="text-3xl font-bold tracking-tight">Sponsors</h1>
			<p class="text-muted-foreground">
				Beheer de sponsors die op de publieke website verschijnen.
			</p>
		</div>

		<div class="flex items-center gap-3">
			{#if opslaanVolgorde}
				<span class="text-sm text-muted-foreground">Volgorde opslaan...</span>
			{/if}

			<Button onclick={nieuweSponsor}>
				<Plus class="mr-2 size-4" />
				Sponsor toevoegen
			</Button>
		</div>
	</div>

	<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
		{#each sponsors as sponsor (sponsor.id)}
			<div
	            role="listitem"
	            draggable="true"
				ondragstart={(event) => versleepStart(event, sponsor.id)}
				ondragover={versleepBoven}
				ondrop={(event) => laatLos(event, sponsor.id)}
				ondragend={versleepStop}
				class:opacity-40={versleepteSponsorId === sponsor.id}
				class="cursor-grab active:cursor-grabbing"
			>
				<Card.Root>
					<Card.Header>
						<div class="flex items-start justify-between gap-2">
							<div class="flex items-center gap-2">
								<GripVertical class="size-5 shrink-0 text-muted-foreground" />
								<Card.Title>{sponsor.naam}</Card.Title>
							</div>

							{#if sponsor.actief}
	<Badge class="cursor-default pointer-events-none">Actief</Badge>
{:else}
	<Badge variant="secondary" class="cursor-default pointer-events-none">
		Inactief
	</Badge>
{/if}
						</div>
					</Card.Header>

					<Card.Content class="flex flex-col gap-4">
						<div class="flex h-40 items-center justify-center rounded-md bg-muted p-4">
							{#if sponsor.logo}
								<img
									src={sponsor.logo}
									alt="Logo {sponsor.naam}"
									class="max-h-full max-w-full object-contain"
								/>
							{:else}
								<span class="text-sm text-muted-foreground">Geen logo</span>
							{/if}
						</div>

						{#if sponsor.website}
							<p class="truncate text-sm text-muted-foreground">
								{sponsor.website}
							</p>
						{/if}

						{#if sponsor.beschrijving}
							<p class="text-sm">{sponsor.beschrijving}</p>
						{/if}

						<div class="flex items-center justify-between text-sm text-muted-foreground">
							<span>Volgorde: {sponsor.volgorde}</span>
							<span>{sponsor.actief ? 'Zichtbaar' : 'Verborgen'}</span>
						</div>

						<div class="flex gap-2">
							<Button
								variant="outline"
								class="flex-1"
								onclick={() => bewerkSponsor(sponsor)}
							>
                            
								<Pencil class="mr-2 size-4" />
								Bewerken
							</Button>

							<Button
	variant="outline"
	size="icon"
	aria-label={sponsor.actief ? 'Sponsor verbergen' : 'Sponsor zichtbaar maken'}
	onclick={() => wijzigStatusSponsor(sponsor.id)}
>
								{#if sponsor.actief}
									<EyeOff class="size-4" />
								{:else}
									<Eye class="size-4" />
								{/if}
							</Button>
                            <Button
	variant="destructive"
	size="icon"
	aria-label="Sponsor verwijderen"
	onclick={() => verwijderSponsor(sponsor.id, sponsor.naam)}
>
	<Trash2 class="size-4" />
</Button>
						</div>
					</Card.Content>
				</Card.Root>
			</div>
		{:else}
			<div class="col-span-full py-12 text-center text-muted-foreground">
				Er zijn nog geen sponsors toegevoegd.
			</div>
		{/each}
	</div>
</div>

{#if modalOpen}
	<SponsorsModal
		data={data.form}
		sponsor={geselecteerdeSponsor}
		onClose={sluitModal}
	/>
{/if}