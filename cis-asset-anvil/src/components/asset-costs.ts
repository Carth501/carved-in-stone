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
	return `${import.meta.env.BASE_URL}Icons/${cost}.png`;
}
