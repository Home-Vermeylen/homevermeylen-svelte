<script lang="ts">
	import * as Card from '$lib/components/ui/card';
	import { Button } from '$lib/components/ui/button';
	import { Plus, Pencil, GripVertical, Trash2 } from 'lucide-svelte';
	import { invalidateAll } from '$app/navigation';
	import VertrouwenscontactenModal from './vertrouwenscontactenmodal.svelte';

	let { data } = $props();

	let modalOpen = $state(false);
	let geselecteerdVertrouwenscontact = $state<any | undefined>(undefined);
	let vertrouwensleden = $state<typeof data.vertrouwensleden>([]);

	let versleeptId = $state<string | null>(null);
	let opslaanVolgorde = $state(false);

	$effect(() => {
		vertrouwensleden = [...data.vertrouwensleden];
	});

	function nieuwVertrouwenscontact() {
		geselecteerdVertrouwenscontact = undefined;
		modalOpen = true;
	}

	function bewerkVertrouwenscontact(lid: any) {
		geselecteerdVertrouwenscontact = lid;
		modalOpen = true;
	}

	function sluitModal() {
		modalOpen = false;
		geselecteerdVertrouwenscontact = undefined;
	}

	function versleepStart(event: DragEvent, id: string) {
		versleeptId = id;

		if (event.dataTransfer) {
			event.dataTransfer.effectAllowed = 'move';
			event.dataTransfer.setData('text/plain', id);
		}
	}

	function versleepBoven(event: DragEvent) {
		event.preventDefault();

		if (event.dataTransfer) {
			event.dataTransfer.dropEffect = 'move';
		}
	}

	function laatLos(event: DragEvent, doelId: string) {
		event.preventDefault();

		if (!versleeptId || versleeptId === doelId) return;

		const oudeIndex = vertrouwensleden.findIndex((lid) => lid.id === versleeptId);
		const nieuweIndex = vertrouwensleden.findIndex((lid) => lid.id === doelId);

		if (oudeIndex === -1 || nieuweIndex === -1) return;

		const nieuweVolgorde = [...vertrouwensleden];
		const [verplaatstLid] = nieuweVolgorde.splice(oudeIndex, 1);
		nieuweVolgorde.splice(nieuweIndex, 0, verplaatstLid);

		vertrouwensleden = nieuweVolgorde;
		versleeptId = null;

		void bewaarVolgorde();
	}

	function versleepStop() {
		versleeptId = null;
	}

	async function bewaarVolgorde() {
		if (opslaanVolgorde) return;

		opslaanVolgorde = true;
		const oudeVolgorde = [...data.vertrouwensleden];

		try {
			const response = await fetch('?/wijzig_volgorde', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/x-www-form-urlencoded'
				},
				body: new URLSearchParams({
					volgorde: JSON.stringify(vertrouwensleden.map((lid) => lid.id))
				})
			});

			if (!response.ok || response.redirected) {
				throw new Error('Opslaan van de volgorde is mislukt.');
			}

			await invalidateAll();
		} catch (error) {
			console.error('Fout bij opslaan vertrouwenscontactvolgorde:', error);
			vertrouwensleden = oudeVolgorde;
			alert('De nieuwe volgorde kon niet worden opgeslagen.');
		} finally {
			opslaanVolgorde = false;
		}
	}

	async function verwijderVertrouwenscontact(id: string, naam: string) {
		if (
			!confirm(
				`Ben je zeker dat je vertrouwenscontact "${naam}" wilt verwijderen? Deze actie kan niet ongedaan worden gemaakt.`
			)
		) {
			return;
		}

		try {
			const response = await fetch('?/verwijder_vertrouwenscontact', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/x-www-form-urlencoded'
				},
				body: new URLSearchParams({ id })
			});

			if (!response.ok || response.redirected) {
				throw new Error('Verwijderen mislukt.');
			}

			await invalidateAll();
		} catch (error) {
			console.error('Fout bij verwijderen vertrouwenscontact:', error);
			alert('Het vertrouwenscontact kon niet worden verwijderd.');
		}
	}
</script>

<svelte:head>
	<title>Vertrouwenscontacten beheren - Home Vermeylen</title>
</svelte:head>

<div class="flex flex-col gap-6 p-6">
	<div class="flex flex-wrap items-center justify-between gap-4">
		<div>
			<h1 class="text-3xl font-bold tracking-tight">Vertrouwenscontacten</h1>
			<p class="text-muted-foreground">
				Beheer de vertrouwenscontacten die op de publieke website verschijnen.
			</p>
		</div>

		<div class="flex items-center gap-3">
			{#if opslaanVolgorde}
				<span class="text-sm text-muted-foreground">Volgorde opslaan...</span>
			{/if}

			<Button onclick={nieuwVertrouwenscontact}>
				<Plus class="mr-2 size-4" />
				Vertrouwenscontact toevoegen
			</Button>
		</div>
	</div>

	<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
		{#each vertrouwensleden as lid (lid.id)}
			<div
				role="listitem"
				draggable="true"
				ondragstart={(event) => versleepStart(event, lid.id)}
				ondragover={versleepBoven}
				ondrop={(event) => laatLos(event, lid.id)}
				ondragend={versleepStop}
				class:opacity-40={versleeptId === lid.id}
				class="cursor-grab active:cursor-grabbing"
			>
				<Card.Root>
					<Card.Header>
						<div class="flex items-center gap-2">
							<GripVertical class="size-5 shrink-0 text-muted-foreground" />
							<Card.Title>{lid.voornaam} {lid.familienaam}</Card.Title>
						</div>
					</Card.Header>

					<Card.Content class="flex flex-col gap-4">
						<div class="flex h-40 items-center justify-center rounded-md bg-muted p-4">
							{#if lid.avatar}
								<img
									src={lid.avatar}
									alt="Profielfoto {lid.voornaam} {lid.familienaam}"
									class="h-32 w-32 rounded-full object-cover"
								/>
							{:else}
								<span class="text-sm text-muted-foreground">Geen profielfoto</span>
							{/if}
						</div>

						<p class="truncate text-sm text-muted-foreground">{lid.email}</p>

						{#if lid.kamernummer}
							<p class="text-sm">{lid.kamernummer}</p>
						{/if}

						<div class="flex items-center justify-between text-sm text-muted-foreground">
							<span>Volgorde: {lid.volgorde}</span>
						</div>

						<div class="flex gap-2">
							<Button
								variant="outline"
								class="flex-1"
								onclick={() => bewerkVertrouwenscontact(lid)}
							>
								<Pencil class="mr-2 size-4" />
								Bewerken
							</Button>

							<Button
								variant="destructive"
								size="icon"
								aria-label="Vertrouwenscontact verwijderen"
								onclick={() =>
									verwijderVertrouwenscontact(
										lid.id,
										`${lid.voornaam} ${lid.familienaam}`
									)}
							>
								<Trash2 class="size-4" />
							</Button>
						</div>
					</Card.Content>
				</Card.Root>
			</div>
		{:else}
			<div class="col-span-full py-12 text-center text-muted-foreground">
				Er zijn nog geen vertrouwenscontacten toegevoegd.
			</div>
		{/each}
	</div>
</div>

{#if modalOpen}
	<VertrouwenscontactenModal
		data={data.form}
		vertrouwenscontact={geselecteerdVertrouwenscontact}
		onClose={sluitModal}
	/>
{/if}