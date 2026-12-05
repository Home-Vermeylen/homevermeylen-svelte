import type { ColumnDef } from '@tanstack/table-core';
import type { VerkiezingenResponse } from '../../../../types/pocketbase-types';
import { renderComponent } from '$lib/components/ui/data-table';
import DataTableDatumButton from './data-table-datum-button.svelte';
import DataTableActions from './data-table-actions.svelte';
import VerkiezingLink from './verkiezing-link.svelte';

export const columns: ColumnDef<VerkiezingenResponse>[] = [
	{
		accessorKey: 'naam',
		header: 'Naam',
		cell: ({ row }) =>
			renderComponent(VerkiezingLink, {
				verkiezing: row.original
			})
	},
	{
		accessorKey: 'created',
		header: ({ column }) =>
			renderComponent(DataTableDatumButton, {
				onclick: () => column.toggleSorting(column.getIsSorted() === 'asc')
			}),
		cell: ({ row }) =>
			new Date(row.getValue('created')).toLocaleDateString('nl-BE', {
				day: 'numeric',
				month: 'short',
				year: 'numeric'
			})
	},
	{
		id: 'status',
		header: 'Status',
		cell: ({ row }) =>
			renderComponent(DataTableActions, {
				verkiezing: row.original
			})
	}
];