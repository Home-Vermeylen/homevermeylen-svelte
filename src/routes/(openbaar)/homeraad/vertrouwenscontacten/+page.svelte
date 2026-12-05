<script lang="ts">
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<svelte:head>
	<title>Homeraad - Vertrouwenscontacten</title>
	<meta name="description" content="Vertrouwenscontacten Home Vermeylen" />
	<link rel="canonical" href="https://homevermeylen.org/homeraad/vertrouwenscontacten" />
</svelte:head>

<div class="flex min-h-[calc(100vh)] flex-col items-center gap-2 mx-5">
	<div class="flex w-full flex-col items-center text-center">
		<h1
			class="scroll-m-20 border-b pt-24 mb-8 text-center text-3xl font-semibold tracking-tight transition-colors first:mt-0"
		>
			Vertrouwenscontacten
		</h1>

		<p class="leading-7 [&:not(:first-child)]:mt-6">
			De vertrouwenscontacten voor dit academiejaar zijn
			{#each data.vertrouwensleden as lid, index}
	{#if index > 0}
		{' en '}
	{/if}
	{lid.voornaam} {lid.familienaam}
{/each}.
		</p>
	</div>

	<div class="mb-10 mt-12 grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2">
		{#each data.vertrouwensleden as lid}
			<div
				class="mx-auto flex w-[300px] flex-col items-center rounded-lg bg-white p-6 shadow-lg md:w-[350px]"
			>
				{#if lid.avatar}
					<img
						src={lid.avatar}
						alt="{lid.voornaam} {lid.familienaam}"
						class="mb-4 h-32 w-32 rounded-full border-2 border-gray-200 bg-gray-100 object-cover"
					/>
				{:else}
					<div
						class="mb-4 flex h-32 w-32 items-center justify-center rounded-full border-2 border-gray-200 bg-gray-100 text-3xl font-semibold text-gray-500"
					>
						{lid.voornaam.charAt(0)}{lid.familienaam.charAt(0)}
					</div>
				{/if}

				<h2 class="mb-2 text-center text-xl font-semibold">
					{lid.voornaam} {lid.familienaam}
				</h2>

				<p class="mb-2 text-sm text-gray-500">Vertrouwenscontact</p>

				<a
					href={`mailto:${lid.email}`}
					class="mb-2 text-sm text-blue-600 hover:underline"
				>
					{lid.email}
				</a>

				<p class="text-sm text-gray-600">Kamer {lid.kamernummer}</p>
			</div>
		{/each}
	</div>
</div>