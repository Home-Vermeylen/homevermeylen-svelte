<script lang="ts">
	import {
		ShieldCheck,
		ScrollText,
		Users,
		CalendarDays,
		ChevronRight,
        Vote
	} from 'lucide-svelte';

	const kaarten = [
		{
			naam: 'Vertrouwenscontacten',
			omschrijving: 'De vertrouwenscontacten van Home Vermeylen beheren.',
			icon: ShieldCheck,
			url: '/beheer/kern/vertrouwenscontacten'
		},
		{
			naam: 'Statuten',
			omschrijving: 'De statuten beheren en aanpassen.',
			icon: ScrollText,
			url: '/beheer/kern/statuten'
		},
		{
			naam: 'Praesidiumleden',
			omschrijving: 'Praesidiumleden en hun functies beheren.',
			icon: Users,
			url: '/beheer/kern/praesidiumleden'
		},
        {
	url: '/beheer/kern/kiescomite',
	naam: 'Kiescomité',
	omschrijving: 'Beheer welke praesidiumleden deel uitmaken van het kiescomité.',
	icon: Vote
},
		{
			naam: 'Academiejaar',
			omschrijving: 'Een nieuw academiejaar aanmaken en beheren.',
			icon: CalendarDays,
			url: '/beheer/kern/academiejaar'
		}
	];
</script>

<svelte:head>
	<title>Kernbeheer | Home Vermeylen</title>
</svelte:head>

<div class="mx-auto w-full max-w-3xl px-4 py-8">
	<div class="mb-8">
		<h1 class="text-3xl font-bold">Kernbeheer</h1>
		<p class="mt-2 text-muted-foreground">
			Beheer hier de algemene gegevens en instellingen van Home Vermeylen.
		</p>
	</div>

	<div class="flex flex-col gap-3">
		{#each kaarten as kaart}
			<a
				href={kaart.url}
				class="group flex items-center gap-4 rounded-xl border bg-background p-4 shadow-sm transition hover:bg-muted/50 hover:shadow-md"
			>
				<div
					class="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-muted"
				>
					<svelte:component this={kaart.icon} class="h-6 w-6" />
				</div>

				<div class="min-w-0 flex-1">
					<h2 class="font-semibold">{kaart.naam}</h2>
					<p class="mt-1 text-sm text-muted-foreground">
						{kaart.omschrijving}
					</p>
				</div>

				<ChevronRight
					class="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1"
				/>
			</a>
		{/each}
	</div>
</div>