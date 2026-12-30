export const aspectCosts = [
	"Bloom",
	"Callous",
	"Deep",
	"Grace",
	"Law",
	"Mythic",
	"Relic",
	"Tide",
	"Weird",
	"Xeno",
	"Zeal",
] as const;

export type AspectCost = (typeof aspectCosts)[number];

export function costIcon(cost: AspectCost | "Aspectless") {
	const filename = cost === "Deep" ? "deep" : cost;
	return `${import.meta.env.BASE_URL}Icons/${filename}.png`;
}
