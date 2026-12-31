import type { AspectCost } from "./asset-costs";
import textureSvg from "./asset-texture.svg?raw";

const aspectTextureSeeds: Record<AspectCost, number> = {
	Bloom: 2,
	Callous: 3,
	Deep: 4,
	Grace: 5,
	Law: 6,
	Mythic: 7,
	Relic: 8,
	Tide: 9,
	Weird: 10,
	Xeno: 11,
	Zeal: 12,
};

const textureSeedPattern = /(<feTurbulence\b[^>]*\bseed=")\d+(")/;

export function getAssetBackground(cost: readonly AspectCost[]) {
	const aspectCount = new Set(cost).size;
	const aspect = aspectCount === 1 ? cost[0] : undefined;
	const seed = aspectCount > 1 ? 13 : aspect ? aspectTextureSeeds[aspect] : 1;

	if (!textureSeedPattern.test(textureSvg)) {
		throw new Error("Asset texture must have a numeric turbulence seed.");
	}

	const svg = textureSvg.replace(
		textureSeedPattern,
		(_match, start: string, end: string) => `${start}${seed}${end}`,
	);

	return {
		backgroundColor: aspect ? `var(--aspect-${aspect.toLowerCase()})` : undefined,
		backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(svg)}")`,
	};
}
