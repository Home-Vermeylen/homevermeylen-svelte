<script lang="ts" module>
	const nav_items = [
		{
			title: 'Activiteiten',
			url: '/activiteiten',
			icon: Calendar
		},
		{
			title: 'Augustjes',
			url: '/augustjes',
			icon: Newspaper
		},
		{
			title: 'Homeraad',
			icon: Users,
			items: [
				{ title: 'Leden', url: '/homeraad/leden' },
				{ title: 'Verslagen', url: '/homeraad/verslagen' },
				{ title: 'Sponsors', url: '/homeraad/sponsors' },
				{ title: 'Clublied', url: '/homeraad/clublied' },
				{ title: 'Contact', url: '/homeraad/contact' },
				{ title: 'Vertrouwenscontacten', url: '/homeraad/vertrouwenscontacten' },
				{ title: 'Statuten', url: '/statuten.pdf' }
			]
		},
		{
			title: 'Info',
			icon: Info,
			items: [
				{ title: 'Geschiedenis', url: '/info/geschiedenis' },
				{ title: 'Veelgestelde Vragen', url: '/info/faq' }
			]
		}
	];
</script>

<script lang="ts">
	import {
		Calendar,
		ChevronDown,
		Facebook,
		Info,
		Instagram,
		LucideEarthLock,
		LucideLogOut,
		Mail,
		Music2,
		Newspaper,
		UserCog,
		Users,
		Vote
	} from 'lucide-svelte';

	import '../../app.postcss';
	import type { PageData } from './$types';

	import * as Sidebar from '$lib/components/ui/sidebar';
	import ThuisPaginaSidebar from '$lib/components/thuispagina-sidebar.svelte';

	import { page } from '$app/stores';
	import Profielmodal from '$lib/components/profielmodal.svelte';
	import * as Dialog from '$lib/components/ui/dialog';
	import Loginform from '$lib/components/loginform.svelte';

	import { superForm } from 'sveltekit-superforms';
	import { zod4Client } from 'sveltekit-superforms/adapters';
	import { LoginGebruikerSchema } from '$lib/schemas';
	import { toast } from 'svelte-sonner';

	import * as DropdownMenu from '$lib/components/ui/dropdown-menu';
	import { Button } from '$lib/components/ui/button';
	import * as Avatar from '$lib/components/ui/avatar';

	import { afterNavigate, goto, pushState, replaceState, invalidateAll } from '$app/navigation';
	import { untrack } from 'svelte';

	import PushMeldingen from '$lib/components/pushmeldingen.svelte';

	interface Props {
		data: PageData;
		children?: import('svelte').Snippet;
	}

	let { data, children }: Props = $props();

	let redirectLoginVerwerkt = false;

afterNavigate(() => {
	if (
		!redirectLoginVerwerkt &&
		$page.url.searchParams.get('login') === '1'
	) {
		redirectLoginVerwerkt = true;

		const url = new URL($page.url);
		url.searchParams.delete('login');

		const nieuweUrl = `${url.pathname}${url.search}${url.hash}`;

		setTimeout(() => {
			replaceState(nieuweUrl, { login: true });
		}, 0);
	}
});

	function sluitLoginmodal() {
		replaceState('', {});
	}

	const login_form = untrack(() =>
		superForm(data.login_data, {
			validators: zod4Client(LoginGebruikerSchema),

			onSubmit({ formData }) {
				//console.log('SUPERFORM verzendt:', Object.fromEntries(formData));
			},

			onResult({ result }) {
				//console.log('SUPERFORM RESULTAAT:', result);

				if (result.type === 'redirect') {
					//console.log('LOGIN REDIRECT:', result.location);
				}
			},

			async onUpdated({ form }) {
				if (form.message?.type === 'error') {
					toast.error(form.message.text);
					return;
				}

				if (form.message?.type === 'success') {
					toast.success(form.message.text);
					sluitLoginmodal();
					await invalidateAll();
				}
			}
		})
	);

	let ingelogd_lid = $derived(
		data.praesidium_leden?.find((v) => v.functie == data.functie_id)
	);

	let isTablet = $derived(data.functie_naam === 'Tablet');
	let isIngelogd = $derived(!!ingelogd_lid || isTablet);
</script>

{#if $page.state.profiel}
	<Profielmodal data={data.profiel_form} {ingelogd_lid} />
{/if}

{#if $page.state.login}
	<Dialog.Root
		open
		onOpenChange={(open) => {
			if (!open) sluitLoginmodal();
		}}
	>
		<Dialog.Content class="sm:max-w-[425px]">
			<Dialog.Header>
				<Dialog.Title>Inloggen</Dialog.Title>
				<Dialog.Description>Log in als Homeraadslid</Dialog.Description>
			</Dialog.Header>

			<Loginform {login_form} praesidium_leden={data.praesidium_leden} />
		</Dialog.Content>
	</Dialog.Root>
{/if}

<Sidebar.Provider open={false}>
	<ThuisPaginaSidebar {nav_items} />

	<Sidebar.Inset>
		<header class="flex h-16 items-center justify-evenly gap-2 border-b px-4">
			<Sidebar.Trigger class="-ml-1 sm:hidden" />

			<a href="/" class="sm:hidden">
				<img src="/logo.png" alt="Home Vermeylen" class="h-10 w-10 object-contain" />
				<span class="sr-only">Home Vermeylen</span>
			</a>

			<nav
				class="fixed md:flex hidden z-50 h-[64px] w-full bg-background shadow-sm dark:bg-gray-950/90"
			>
				<div class="w-full max-w-7xl mx-auto px-4">
					<div class="flex justify-evenly h-14 items-center">
						<a href="/" class="flex items-center">
							<img src="/logo.png" alt="Home Vermeylen" class="h-10 w-10 object-contain" />
							<span class="sr-only">Home Vermeylen</span>
						</a>

						<nav class="hidden md:flex gap-4">
							{#each nav_items as group}
								{#if group.items}
									<DropdownMenu.Root>
										<DropdownMenu.Trigger>
											<Button variant="ghost" class="flex gap-2 items-center">
												{#if group.icon}
													<group.icon />
												{/if}
												{group.title}
												<ChevronDown class="h-4 w-4" />
											</Button>
										</DropdownMenu.Trigger>

										<DropdownMenu.Content>
											<DropdownMenu.Group>
												{#each group.items as subitem}
													<DropdownMenu.Item
														onSelect={() => {
															if (subitem.url === '/statuten.pdf') {
																window.open(subitem.url, '_blank', 'noopener,noreferrer');
															} else {
																goto(subitem.url);
															}
														}}
													>
														{subitem.title}
													</DropdownMenu.Item>
												{/each}
											</DropdownMenu.Group>
										</DropdownMenu.Content>
									</DropdownMenu.Root>
								{:else}
									<Button
										href={group.url}
										variant="ghost"
										class="flex gap-2 items-center"
									>
										{#if group.icon}
											<group.icon />
										{/if}
										{group.title}
									</Button>
								{/if}
							{/each}
						</nav>

						<PushMeldingen />

						{#if isIngelogd}
							<DropdownMenu.Root>
								<DropdownMenu.Trigger>
									{#if ingelogd_lid}
										<Avatar.Root>
											<Avatar.Image
												class="object-cover"
												src={ingelogd_lid.avatar}
												alt={`${ingelogd_lid.voornaam} ${ingelogd_lid.familienaam}`}
											/>
											<Avatar.Fallback>
												{ingelogd_lid.voornaam?.at(0)}{ingelogd_lid.familienaam?.at(0)}
											</Avatar.Fallback>
										</Avatar.Root>
									{:else}
										<Button variant="ghost">Tablet</Button>
									{/if}
								</DropdownMenu.Trigger>

								<DropdownMenu.Content>
									<DropdownMenu.Group>
										{#if ingelogd_lid}
											<DropdownMenu.Label>
												{ingelogd_lid.voornaam} {ingelogd_lid.familienaam}
											</DropdownMenu.Label>

											<DropdownMenu.Separator />

											<DropdownMenu.Item
												class="flex gap-1 items-center"
												onSelect={() => goto('/beheer')}
											>
												<LucideEarthLock class="h-4 w-4" />
												Beheerspagina
											</DropdownMenu.Item>

											<DropdownMenu.Item
												class="flex gap-1 items-center"
												onSelect={() => pushState('', { profiel: true })}
											>
												<UserCog class="h-4 w-4" />
												Profiel
											</DropdownMenu.Item>

											<DropdownMenu.Item
												class="flex gap-1 items-center"
												onSelect={() => goto('/stem')}
											>
												<Vote class="h-4 w-4" />
												Stemmen
											</DropdownMenu.Item>
										{:else if isTablet}
											<DropdownMenu.Label>Tabletaccount</DropdownMenu.Label>
										{/if}

										<DropdownMenu.Item
											class="flex gap-1 items-center"
											onSelect={() => goto('/logout')}
										>
											<LucideLogOut class="h-4 w-4" />
											Uitloggen
										</DropdownMenu.Item>
									</DropdownMenu.Group>
								</DropdownMenu.Content>
							</DropdownMenu.Root>
						{:else}
							<Button onclick={() => pushState('', { login: true })}>Log In</Button>
						{/if}
					</div>
				</div>
			</nav>

			<PushMeldingen />

			{#if isIngelogd}
				<DropdownMenu.Root>
					<DropdownMenu.Trigger class="sm:hidden">
						{#if ingelogd_lid}
							<Avatar.Root>
								<Avatar.Image
									class="object-cover"
									src={ingelogd_lid.avatar}
									alt={`${ingelogd_lid.voornaam} ${ingelogd_lid.familienaam}`}
								/>
								<Avatar.Fallback>
									{ingelogd_lid.voornaam?.at(0)}{ingelogd_lid.familienaam?.at(0)}
								</Avatar.Fallback>
							</Avatar.Root>
						{:else}
							<Button variant="ghost">Tablet</Button>
						{/if}
					</DropdownMenu.Trigger>

					<DropdownMenu.Content>
						<DropdownMenu.Group>
							{#if ingelogd_lid}
								<DropdownMenu.Label>
									{ingelogd_lid.voornaam} {ingelogd_lid.familienaam}
								</DropdownMenu.Label>

								<DropdownMenu.Separator />

								<DropdownMenu.Item
									class="flex gap-1 items-center"
									onSelect={() => goto('/beheer')}
								>
									<LucideEarthLock class="h-4 w-4" />
									Beheerspagina
								</DropdownMenu.Item>

								<DropdownMenu.Item
									class="flex gap-1 items-center"
									onSelect={() => pushState('', { profiel: true })}
								>
									<UserCog class="h-4 w-4" />
									Profiel
								</DropdownMenu.Item>

								<DropdownMenu.Item
									class="flex gap-1 items-center"
									onSelect={() => goto('/stem')}
								>
									<Vote class="h-4 w-4" />
									Stemmen
								</DropdownMenu.Item>
							{:else if isTablet}
								<DropdownMenu.Label>Tabletaccount</DropdownMenu.Label>
							{/if}

							<DropdownMenu.Item
								class="flex gap-1 items-center"
								onSelect={() => goto('/logout')}
							>
								<LucideLogOut class="h-4 w-4" />
								Uitloggen
							</DropdownMenu.Item>
						</DropdownMenu.Group>
					</DropdownMenu.Content>
				</DropdownMenu.Root>
			{:else}
				<Button class="sm:hidden" onclick={() => pushState('', { login: true })}>
					Log In
				</Button>
			{/if}
		</header>

		{@render children?.()}

		<footer class="flex items-center gap-5 flex-col p-10 bg-background">
			<img
				alt="Schild Home Vermeylen"
				class="w-20 h-20 object-contain"
				width={1080}
				height={901}
				src="/logo.png"
			/>

			<p class="font-bold text-center">Homeraad Vermeylen</p>

			<p class="text-center">
				Deze webpagina is opgemaakt door de vrijwilligers van de Homeraad
			</p>

			<div class="grid grid-flow-col gap-4 justify-evenly">
				<a
					class="btn btn-ghost"
					href="https://www.facebook.com/Home-Vermeylen-845283782203005/"
				>
					<Facebook />
				</a>

				<a class="btn btn-ghost" href="https://www.instagram.com/homevermeylen/">
					<Instagram />
				</a>

				<a
					class="btn btn-ghost"
					href="https://www.tiktok.com/@homevermeylen/video/7177768007366659333"
				>
					<Music2 />
				</a>

				<a class="btn btn-ghost" href="mailto:homeraadvermeylen@gmail.com">
					<Mail />
				</a>
			</div>
		</footer>
	</Sidebar.Inset>
</Sidebar.Provider>