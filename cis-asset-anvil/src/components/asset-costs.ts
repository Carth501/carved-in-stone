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

export function sortAspectCosts(costs: readonly AspectCost[]) {
	return costs
		.map((cost, index) => ({ cost, index }))
		.sort((a, b) => a.cost.localeCompare(b.cost));
}

export function costIcon(cost: AspectCost | "Aspectless") {
	return `${import.meta.env.BASE_URL}Icons/${cost}.png`;
}
