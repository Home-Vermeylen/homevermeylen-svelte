<script lang="ts">
	import { page } from '$app/stores';
	import { replaceState, invalidateAll } from '$app/navigation';
	import * as Dialog from '$lib/components/ui/dialog';
	import * as Form from '$lib/components/ui/form';
	import { NieuweVerkiezingSchema } from '$lib/schemas';
	import { LoaderCircle } from 'lucide-svelte';
	import { superForm } from 'sveltekit-superforms';
	import { zod4 } from 'sveltekit-superforms/adapters';
	import Button from './ui/button/button.svelte';
	import { Input } from './ui/input';
	import { untrack } from 'svelte';

	let { data } = $props();

	const form = superForm(untrack(() => data), {
		validators: zod4(NieuweVerkiezingSchema),

		async onUpdated({ form }) {
			if (form.valid && form.message?.type === 'success') {
				sluitModal();
				await invalidateAll();
			}
		}
	});

	const { form: formData, enhance, delayed } = form;

	function sluitModal() {
		replaceState('', {
			...$page.state,
			new_modal: false
		});
	}
</script>

<Dialog.Root
	open={true}
	onOpenChange={(open) => {
		if (!open) {
			sluitModal();
		}
	}}
>
	<Dialog.Content>
		<Dialog.Header>
			<Dialog.Title>Nieuwe verkiezing</Dialog.Title>
		</Dialog.Header>

		<form
			method="POST"
			class="flex flex-col gap-5"
			use:enhance
			action="/api/verkiezingen"
		>
			<Form.Field {form} name="naam">
				<Form.Control>
					{#snippet children({ props })}
						<Form.Label>Naam</Form.Label>
						<Input
							{...props}
							bind:value={$formData.naam}
							placeholder="Naam van de verkiezing"
						/>
					{/snippet}
				</Form.Control>
				<Form.FieldErrors />
			</Form.Field>

			<div class="flex justify-end gap-2">
				<Button type="button" variant="outline" onclick={sluitModal}>
					Annuleren
				</Button>

				{#if $delayed}
					<Button disabled>
						<LoaderCircle class="animate-spin" />
						Even geduld
					</Button>
				{:else}
					<Form.Button disabled={!$formData.naam?.trim()}>
						Opslaan
					</Form.Button>
				{/if}
			</div>
		</form>
	</Dialog.Content>
</Dialog.Root>