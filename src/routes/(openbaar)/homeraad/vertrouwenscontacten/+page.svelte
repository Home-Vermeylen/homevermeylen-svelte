<script lang="ts">
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<svelte:head>
	<title>Homeraad - Vertrouwenscontacten</title>
	<meta name="description" content="Vertrouwenscontacten Home Vermeylen" />
	<link rel="canonical" href="https://homevermeylen.org/homeraad/vertrouwenscontacten" />
</svelte:head>

<div class="mx-5 flex min-h-[calc(100vh)] flex-col items-center gap-2">
	<div class="flex w-full flex-col items-center text-center">
		<h1
			class="mb-8 scroll-m-20 border-b pt-24 text-center text-3xl font-semibold tracking-tight transition-colors first:mt-0"
		>
			Vertrouwenscontacten
		</h1>

		<p class="leading-7 [&:not(:first-child)]:mt-6">
			De vertrouwenscontacten voor dit academiejaar zijn
			{#each data.vertrouwensleden as lid, index}
				{#if index > 0}
					{' en '}
				{/if}
				{lid.voornaam}
				{lid.familienaam}
			{/each}.
		</p>
	</div>

	<div class="mb-10 mt-12 grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2">
		{#each data.vertrouwensleden as lid}
			<div
				class="mx-auto flex w-[300px] flex-col items-center rounded-lg border bg-card p-6 text-card-foreground shadow-lg md:w-[350px]"
			>
				{#if lid.avatar}
					<img
						src={lid.avatar}
						alt="{lid.voornaam} {lid.familienaam}"
						class="mb-4 h-32 w-32 rounded-full border-2 border-border bg-muted object-cover"
					/>
				{:else}
					<div
						class="mb-4 flex h-32 w-32 items-center justify-center rounded-full border-2 border-border bg-muted text-3xl font-semibold text-muted-foreground"
					>
						{lid.voornaam.charAt(0)}{lid.familienaam.charAt(0)}
					</div>
				{/if}

				<h2 class="mb-2 text-center text-xl font-semibold">
					{lid.voornaam} {lid.familienaam}
				</h2>

				<p class="mb-2 text-sm text-muted-foreground">Vertrouwenscontact</p>

				<a
					href={`mailto:${lid.email}`}
					class="mb-2 text-sm text-primary hover:underline"
				>
					{lid.email}
				</a>

				<p class="text-sm text-muted-foreground">Kamer {lid.kamernummer}</p>
			</div>
		{/each}
	</div>
</div>