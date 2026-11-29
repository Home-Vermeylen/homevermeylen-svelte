<script lang="ts">
	import * as Card from '$lib/components/ui/card';

	let { data } = $props();
</script>

<svelte:head>
	<title>Homeraad - Sponsors</title>
	<meta name="description" content="Sponsors homeraad Home Vermeylen" />
	<link rel="canonical" href="https://homevermeylen.org/homeraad/sponsors" />
</svelte:head>

<div class="flex min-h-[calc(100vh)] flex-col items-center gap-2 mx-5">
	<div class="flex w-full flex-col items-center text-center">
		<h1
			class="scroll-m-20 border-b text-center text-3xl font-semibold tracking-tight transition-colors first:mt-0 pt-24 mb-8"
		>
			Sponsors
		</h1>

		<div class="grid gap-x-10 gap-y-10 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
			{#each data.sponsors as sponsor (sponsor.id)}
				<a
					href={sponsor.website || undefined}
					target={sponsor.website ? '_blank' : undefined}
					rel={sponsor.website ? 'noopener noreferrer' : undefined}
					class="relative group"
				>
					<Card.Root class="cursor-pointer transition-shadow hover:shadow-lg">
						<Card.Header>
							<Card.Title>{sponsor.naam}</Card.Title>
						</Card.Header>

						<Card.Content class="relative flex items-center justify-center">
							{#if sponsor.logo}
								<img
									src={sponsor.logo}
									alt="Logo {sponsor.naam}"
									class="h-[250px] w-[250px] object-contain"
									width="250"
									height="250"
								/>
							{:else}
								<div class="flex h-[250px] w-[250px] items-center justify-center">
									Geen logo beschikbaar
								</div>
							{/if}

							{#if sponsor.beschrijving}
								<div
									class="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/80 p-4 text-white opacity-0 transition-opacity group-hover:opacity-100"
								>
									{sponsor.beschrijving}
								</div>
							{/if}
						</Card.Content>
					</Card.Root>
				</a>
			{/each}
		</div>
	</div>
</div>