<script lang="ts">
	import { onMount } from 'svelte';
	import * as Card from '$lib/components/ui/card';
	import { BookOpen, BookOpenCheck } from 'lucide-svelte';
	import { Button } from './ui/button';

	let { augustje } = $props();

	let gelezen = $state(false);

	onMount(() => {
		gelezen = window.localStorage.getItem(augustje.id) !== null;
	});

	const setGelezen = () => {
		window.localStorage.setItem(augustje.id, 'gelezen');
		gelezen = true;
	};
</script>

<Card.Root class="w-80 md:w-96">
	<Card.Header class="text-center pb-5">
		<Card.Title>{augustje.naam}</Card.Title>
	</Card.Header>
	<Card.Footer class="flex justify-center">
		<Button
			onclick={setGelezen}
			href={augustje.pdf}
			target="_blank"
			rel="noopener noreferrer"
			variant={gelezen ? 'outline' : 'default'}
			class="flex items-center gap-1"
		>
			{#if gelezen}
				<BookOpenCheck class="h-4 w-4" /> Gelezen
			{:else}
				<BookOpen class="h-4 w-4" />
				Lezen
			{/if}
		</Button>
	</Card.Footer>
</Card.Root>