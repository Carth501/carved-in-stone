import type { AspectCost } from "./asset-costs";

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

const textureSettings = {
	width: 800,
	height: 800,
	opacity: 0.25,
	frequencyX: 0.04,
	frequencyY: 0.14,
};

export function getAssetBackground(cost: readonly AspectCost[]) {
	const aspectCount = new Set(cost).size;
	const aspect = aspectCount === 1 ? cost[0] : undefined;
	const seed = aspectCount > 1 ? 13 : aspect ? aspectTextureSeeds[aspect] : 1;
	const backgroundColor = aspect
		? `var(--aspect-${aspect.toLowerCase()})`
		: aspectCount > 1
			? "var(--aspect-multi)"
			: "var(--aspectless)";
	const textureCode = `<svg xmlns="http://www.w3.org/2000/svg" width="${textureSettings.width}" height="${textureSettings.height}">
	<filter id="m" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
		<feTurbulence type="fractalNoise" baseFrequency="${textureSettings.frequencyX} ${textureSettings.frequencyY}" numOctaves="5" seed="${seed}"/>
		<feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.36  0 0 0 0 0.39  1 0 0 0 0"/>
		<feComponentTransfer>
			<feFuncA type="table" tableValues="0 0 0 0 .8 0 0 0 0"/>
		</feComponentTransfer>
	</filter>
	<rect opacity="${textureSettings.opacity}" width="100%" height="100%" filter="url(#m)"/>
</svg>`;

	return {
		"--asset-card-solid-background": backgroundColor,
		backgroundColor,
		backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(textureCode)}")`,
	};
}
