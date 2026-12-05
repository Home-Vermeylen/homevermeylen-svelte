<script lang="ts">
	import * as Dialog from '$lib/components/ui/dialog';
	import * as Form from '$lib/components/ui/form';
	import { VertrouwenscontactSchema } from '$lib/schemas';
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
		data: SuperValidated<Infer<typeof VertrouwenscontactSchema>>;
		vertrouwenscontact?: any;
		onClose: () => void;
	}

	let { data, vertrouwenscontact, onClose }: Props = $props();

	const form = untrack(() =>
		superForm(data, {
			validators: zod4(VertrouwenscontactSchema),
			async onUpdated({ form: updatedForm }) {
				if (updatedForm.valid) {
					onClose();
				}
			}
		})
	);

	let avatar = fileProxy(form, 'avatar');
	let avatarUrl: string | null = $state(null);

	const { form: formData, enhance, delayed, isTainted, tainted } = form;

	$effect(() => {
		if (vertrouwenscontact) {
			$formData.id = vertrouwenscontact.id;
			$formData.voornaam = vertrouwenscontact.voornaam;
			$formData.familienaam = vertrouwenscontact.familienaam;
			$formData.email = vertrouwenscontact.email;
			$formData.kamernummer = vertrouwenscontact.kamernummer ?? '';
			$formData.volgorde = vertrouwenscontact.volgorde;
			avatarUrl = vertrouwenscontact.avatar ?? null;
		} else {
			$formData.id = '';
			$formData.voornaam = '';
			$formData.familienaam = '';
			$formData.email = '';
			$formData.kamernummer = '';
			$formData.volgorde = 0;
			avatarUrl = null;
		}
	});
</script>

<Dialog.Root open={true} onOpenChange={(open) => !open && onClose()}>
	<Dialog.Content class="max-h-[90vh] overflow-y-auto">
		<Dialog.Header>
			<Dialog.Title>
				{#if vertrouwenscontact}
					{vertrouwenscontact.voornaam} {vertrouwenscontact.familienaam} bewerken
				{:else}
					Nieuw vertrouwenscontact
				{/if}
			</Dialog.Title>
		</Dialog.Header>

		<form
			method="POST"
			use:enhance
			enctype="multipart/form-data"
			action="?/opslaan_vertrouwenscontact"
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
				{#if avatarUrl}
					<img
						src={avatarUrl}
						alt="Profielfoto vertrouwenscontact"
						class="h-40 w-40 rounded-full object-cover"
					/>
				{/if}

				<Form.Field {form} name="avatar">
					<Form.Control>
						{#snippet children({ props })}
							<input
								{...props}
								type="file"
								accept="image/*"
								bind:files={$avatar}
								class="border-input bg-background w-full rounded-md border px-3 py-2 text-sm"
								onchange={(event) => {
									const file = event.currentTarget.files?.[0];

									if (file) {
										avatarUrl = URL.createObjectURL(file);
									}
								}}
							/>
						{/snippet}
					</Form.Control>
					<Form.FieldErrors />
				</Form.Field>
			</div>

			<Form.Field {form} name="voornaam">
				<Form.Control>
					{#snippet children({ props })}
						<Form.Label>Voornaam</Form.Label>
						<Input {...props} bind:value={$formData.voornaam} placeholder="Voornaam" />
					{/snippet}
				</Form.Control>
				<Form.FieldErrors />
			</Form.Field>

			<Form.Field {form} name="familienaam">
				<Form.Control>
					{#snippet children({ props })}
						<Form.Label>Familienaam</Form.Label>
						<Input
							{...props}
							bind:value={$formData.familienaam}
							placeholder="Familienaam"
						/>
					{/snippet}
				</Form.Control>
				<Form.FieldErrors />
			</Form.Field>

			<Form.Field {form} name="email">
				<Form.Control>
					{#snippet children({ props })}
						<Form.Label>E-mailadres</Form.Label>
						<Input
							{...props}
							type="email"
							bind:value={$formData.email}
							placeholder="naam@voorbeeld.be"
						/>
					{/snippet}
				</Form.Control>
				<Form.FieldErrors />
			</Form.Field>

			<Form.Field {form} name="kamernummer">
				<Form.Control>
					{#snippet children({ props })}
						<Form.Label>Kamernummer</Form.Label>
						<Input
							{...props}
							bind:value={$formData.kamernummer}
							placeholder="Bijvoorbeeld 7, gang 4 - Home Heymans"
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