type Verkiezing = {
	id: string;
	actief: boolean;
};

export const VerkiezingState = $state<{
	verkiezing: Verkiezing | undefined;
}>({
	verkiezing: undefined
});