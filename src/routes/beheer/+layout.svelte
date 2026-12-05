<script lang="ts">
	import { page } from '$app/stores';
	import ProfielModal from '$lib/components/profielmodal.svelte';
	import * as Avatar from '$lib/components/ui/avatar/';
	import { Button } from '$lib/components/ui/button/index.js';
	import * as Dialog from '$lib/components/ui/dialog';
	import * as DropdownMenu from '$lib/components/ui/dropdown-menu/index.js';
	import * as Sheet from '$lib/components/ui/sheet/index.js';
	import * as Tooltip from '$lib/components/ui/tooltip/index.js';
	import '../../app.postcss';
	import type { PageData } from './$types';
	import BeheerSidebar from '$lib/components/beheer-sidebar.svelte';
	import * as Sidebar from '$lib/components/ui/sidebar';
	import * as Breadcrumb from '$lib/components/ui/breadcrumb';
	import { Separator } from '$lib/components/ui/separator';
	import { ArrowLeft, ArrowRight } from 'lucide-svelte';

	interface Props {
		data: PageData;
		children?: import('svelte').Snippet;
	}

	let { data, children }: Props = $props();

	// Centrale vertaling van URL-segmenten naar leesbare paginanamen.
	const breadcrumbNamen: Record<string, string> = {
		kern: 'Kernbeheer',
		statuten: 'Statuten',
		vertrouwenscontacten: 'Vertrouwenscontacten',
		praesidiumleden: 'Praesidiumleden',
		kiescomite: 'Kiescomité',
		academiejaar: 'Academiejaar',
		baravonden: 'Baravonden',
		drankjes: 'Drankjes',
		fakkels: 'Fakkels & Bakken',
		sponsors: 'Sponsors',
		overzicht: 'Verkoopoverzicht',
		druktebarometer: 'Druktebarometer'
	};

	type BreadcrumbItem = {
		label: string;
		href?: string;
	};

	let baravond = $derived(
		($page.data as PageData & {
			baravond?: { id: string; naam: string };
		}).baravond
	);

	let breadcrumbItems = $derived.by((): BreadcrumbItem[] => {
		const pathname = $page.url.pathname;
		const segmenten = pathname.split('/').filter(Boolean);

		// De eerste twee segmenten zijn altijd /beheer.
		const beheerSegmenten = segmenten.slice(1);

		const customBreadcrumb = ($page.data as PageData & {
			breadcrumb?: {
				label: string;
				href?: string;
			};
		}).breadcrumb;

		const items: BreadcrumbItem[] = [
			{ label: 'Beheerspagina', href: '/beheer' }
		];

		// Speciale breadcrumb-opbouw voor baravonden.
		if (baravond) {
			items.push({
				label: 'Baravonden',
				href: '/beheer/baravonden'
			});

			if (pathname.includes('druktebarometer')) {
				items.push({ label: 'Druktebarometer' });
			} else {
				items.push({
					label: baravond.naam,
					href: `/beheer/baravonden/${baravond.id}`
				});

				if (pathname.endsWith('/overzicht')) {
					items.push({ label: 'Verkoopoverzicht' });
				}
			}

			return items;
		}

		// Automatische opbouw voor alle andere beheerpagina's.
		for (let i = 0; i < beheerSegmenten.length; i++) {
			const segment = beheerSegmenten[i];
			const isLaatste = i === beheerSegmenten.length - 1;

			const label =
				isLaatste && customBreadcrumb?.label
					? customBreadcrumb.label
					: breadcrumbNamen[segment] ??
						segment.charAt(0).toUpperCase() + segment.slice(1);

			const href = '/beheer/' + beheerSegmenten.slice(0, i + 1).join('/');

			items.push({
				label,
				href: isLaatste ? customBreadcrumb?.href : href
			});
		}

		return items;
	});

	type PraesidiumLidMetKiescomite = NonNullable<PageData['praesidium_leden']>[number] & {
		kiescomite?: boolean;
	};

	let ingelogd_lid = $derived(
		data.praesidium_leden?.find(
			(v) => v.functie == data.functie_id
		) as PraesidiumLidMetKiescomite | undefined
	);
</script>

<svelte:head>
	<title>Beheer</title>
	<meta name="description" content="De beheerspagina van de website van Home Vermeylen" />
</svelte:head>

{#if $page.state.profiel}
	<ProfielModal data={data.profiel_form} {ingelogd_lid} />
{/if}

<Sidebar.Provider>
	<BeheerSidebar gebruiker={ingelogd_lid} kiescomite={ingelogd_lid?.kiescomite ?? false} />

	<Sidebar.Inset>
		<header
			class="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12"
		>
			<div class="flex items-center gap-2 px-4">
				<Sidebar.Trigger class="-ml-1" />

				<Separator orientation="vertical" class="mr-2 h-4" />

				<Button
					variant="ghost"
					size="icon"
					class="h-8 w-8"
					onclick={() => window.history.back()}
					aria-label="Ga terug"
					title="Ga terug"
				>
					<ArrowLeft class="h-4 w-4" />
				</Button>

				<Button
					variant="ghost"
					size="icon"
					class="h-8 w-8"
					onclick={() => window.history.forward()}
					aria-label="Ga vooruit"
					title="Ga vooruit"
				>
					<ArrowRight class="h-4 w-4" />
				</Button>

				<Separator orientation="vertical" class="mr-2 h-4" />

				<Breadcrumb.Root>
					<Breadcrumb.List>
						{#each breadcrumbItems as item, index}
							{#if index > 0}
								<Breadcrumb.Separator />
							{/if}

							<Breadcrumb.Item>
								{#if item.href}
									<Breadcrumb.Link href={item.href}>
										{item.label}
									</Breadcrumb.Link>
								{:else}
									<Breadcrumb.Page>
										{item.label}
									</Breadcrumb.Page>
								{/if}
							</Breadcrumb.Item>
						{/each}
					</Breadcrumb.List>
				</Breadcrumb.Root>
			</div>
		</header>

		<div class="flex flex-1 flex-col gap-4 p-4 pt-0">
			{@render children?.()}
		</div>
	</Sidebar.Inset>
</Sidebar.Provider>