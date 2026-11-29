<script lang="ts">
	import * as Dialog from '$lib/components/ui/dialog';
	import * as Form from '$lib/components/ui/form';
	import { SponsorSchema } from '$lib/schemas';
	import {
		fileProxy,
		superForm,
		type Infer,
		type SuperValidated
	} from 'sveltekit-superforms';
	import { zod4 } from 'sveltekit-superforms/adapters';
	import { Input } from '$lib/components/ui/input/index.js';
	import { Button } from '$lib/components/ui/button';
	import { LoaderCircle } from 'lucide-svelte';
    import { untrack } from 'svelte';

	interface Props {
		data: SuperValidated<Infer<typeof SponsorSchema>>;
		sponsor?: any;
		onClose: () => void;
	}

	let { data, sponsor, onClose }: Props = $props();

	const form = untrack(() => superForm(data, {
		validators: zod4(SponsorSchema),
		async onUpdated({ form: updatedForm }) {
			if (updatedForm.valid) {
				onClose();
			}
		}
	}));

	let logo = fileProxy(form, 'logo');
	let logoUrl: string | null = $state(null);

	const { form: formData, enhance, delayed, isTainted, tainted } = form;

	$effect(() => {
		if (sponsor) {
			$formData.id = sponsor.id;
			$formData.naam = sponsor.naam;
			$formData.website = sponsor.website ?? '';
			$formData.beschrijving = sponsor.beschrijving ?? '';
			$formData.actief = sponsor.actief;
			$formData.volgorde = sponsor.volgorde;
			logoUrl = sponsor.logo ?? null;
		} else {
			$formData.id = '';
			$formData.naam = '';
			$formData.website = '';
			$formData.beschrijving = '';
			$formData.actief = true;
			$formData.volgorde = 0;
			logoUrl = null;
		}
	});
</script>

<Dialog.Root open={true} onOpenChange={(open) => !open && onClose()}>
	<Dialog.Content class="max-h-[90vh] overflow-y-auto">
		<Dialog.Header>
			<Dialog.Title>
				{#if sponsor}
					{sponsor.naam} bewerken
				{:else}
					Nieuwe sponsor
				{/if}
			</Dialog.Title>
		</Dialog.Header>

		<form
			method="POST"
			use:enhance
			enctype="multipart/form-data"
			action="?/opslaan_sponsor"
			class="flex flex-col gap-4"
		>
			<Form.Field {form} name="id">
				<Form.Control>
					{#snippet children({ props })}
						<Input {...props} type="hidden" bind:value={$formData.id} />
					{/snippet}
				</Form.Control>
			</Form.Field>

			<div class="flex flex-col items-center gap-2">
				{#if logoUrl}
					<img
						src={logoUrl}
						alt="Logo sponsor"
						class="h-40 w-40 rounded-md object-contain"
					/>
				{/if}

				<Form.Field {form} name="logo">
					<Form.Control>
						{#snippet children({ props })}
							<input
								{...props}
								type="file"
								accept="image/*"
								bind:files={$logo}
								class="border-input bg-background w-full rounded-md border px-3 py-2 text-sm"
								onchange={(event) => {
									const file = event.currentTarget.files?.[0];

									if (file) {
										logoUrl = URL.createObjectURL(file);
									}
								}}
							/>
						{/snippet}
					</Form.Control>
					<Form.FieldErrors />
				</Form.Field>
			</div>

			<Form.Field {form} name="naam">
				<Form.Control>
					{#snippet children({ props })}
						<Form.Label>Naam</Form.Label>
						<Input {...props} bind:value={$formData.naam} placeholder="Naam sponsor" />
					{/snippet}
				</Form.Control>
				<Form.FieldErrors />
			</Form.Field>

			<Form.Field {form} name="website">
				<Form.Control>
					{#snippet children({ props })}
						<Form.Label>Website</Form.Label>
						<Input
							{...props}
							bind:value={$formData.website}
							placeholder="https://voorbeeld.be"
						/>
					{/snippet}
				</Form.Control>
				<Form.FieldErrors />
			</Form.Field>

			<Form.Field {form} name="beschrijving">
				<Form.Control>
					{#snippet children({ props })}
						<Form.Label>Beschrijving / kortingsactie</Form.Label>
						<Input
							{...props}
							bind:value={$formData.beschrijving}
							placeholder="Bijvoorbeeld 10% korting op vertoon van lidkaart"
						/>
					{/snippet}
				</Form.Control>
				<Form.FieldErrors />
			</Form.Field>

			<Form.Field {form} name="volgorde">
				<Form.Control>
					{#snippet children({ props })}
						<Form.Label>Volgorde</Form.Label>
						<Input {...props} type="number" bind:value={$formData.volgorde} />
					{/snippet}
				</Form.Control>
				<Form.FieldErrors />
			</Form.Field>

			<Form.Field {form} name="actief">
				<Form.Control>
					{#snippet children({ props })}
						<div class="flex items-center gap-2">
							<input {...props} type="checkbox" bind:checked={$formData.actief} />
							<Form.Label>Actief</Form.Label>
						</div>
					{/snippet}
				</Form.Control>
				<Form.FieldErrors />
			</Form.Field>

			{#if $delayed}
				<Button disabled>
					<LoaderCircle class="animate-spin" />
					Even geduld
				</Button>
			{:else}
				<Form.Button disabled={!isTainted($tainted)}>Opslaan</Form.Button>
			{/if}
		</form>
	</Dialog.Content>
</Dialog.Root>