<script lang="ts">
	import { pushState } from '$app/navigation';
	import { Button } from '$lib/components/ui/button/index.js';
	import { Switch } from '$lib/components/ui/switch';
	import { Trash2 } from 'lucide-svelte';
	import type { VerkiezingenResponse } from '../../../../types/pocketbase-types';

	let { verkiezing }: { verkiezing: VerkiezingenResponse } = $props();

	let actief = $state(false);

$effect(() => {
	actief = verkiezing.actief;
});
	let laden = $state(false);

	async function wijzigActief(waarde: boolean) {
		laden = true;

		try {
			const response = await fetch(`/api/verkiezingen/${verkiezing.id}`, {
				method: 'PATCH',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({ actief: waarde })
			});

			if (!response.ok) {
				throw new Error('De status kon niet worden aangepast.');
			}

			actief = waarde;
		} catch (error) {
			console.error(error);
			alert('De status van de verkiezing kon niet worden aangepast.');
		} finally {
			laden = false;
		}
	}

	function verwijderVerkiezing() {
		pushState('', { verwijder_id: verkiezing.id });
	}
</script>

<div class="flex items-center gap-3">
	<Switch
		checked={actief}
		onCheckedChange={wijzigActief}
		disabled={laden}
		aria-label="Verkiezing activeren of deactiveren"
	/>

	<Button
		variant="ghost"
		size="icon"
		class="size-8 text-destructive hover:text-destructive"
		onclick={verwijderVerkiezing}
	>
		<Trash2 class="size-4" />
		<span class="sr-only">Verwijder verkiezing</span>
	</Button>
</div>