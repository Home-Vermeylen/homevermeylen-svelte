let gecachedPraesidium: any = null;
let laatstePraesidiumUpdate = 0;

export const PRAESIDIUM_CACHE_DUUR = 5 * 60 * 1000;

export function haalGecachedPraesidiumOp() {
	return {
		praesidium: gecachedPraesidium,
		laatsteUpdate: laatstePraesidiumUpdate
	};
}

export function bewaarGecachedPraesidium(praesidium: any) {
	gecachedPraesidium = praesidium;
	laatstePraesidiumUpdate = Date.now();
}

export function maakPraesidiumCacheLeeg() {
	gecachedPraesidium = null;
	laatstePraesidiumUpdate = 0;
}