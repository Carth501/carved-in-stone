import { parseTags } from "./asset-tags";

export const permanentTags = ["Creature", "Device", "Effect", "Stone"] as const;
export const ephemeralTags = ["Spell"] as const;
export const assetTypeTags = [...permanentTags, ...ephemeralTags];

export type AssetTypeTag = (typeof assetTypeTags)[number];

export function getCompatibleAssetTypeTags(tags: string[]): AssetTypeTag[] {
	const selectedTags = new Set<AssetTypeTag>();
	let selectedCategory: "permanent" | "ephemeral" | undefined;

	for (const value of tags) {
		const tag = assetTypeTags.find(
			(assetTypeTag) =>
				assetTypeTag.toLowerCase() === value.toLowerCase(),
		);
		if (!tag) continue;

		const category = permanentTags.some(
			(permanentTag) => permanentTag === tag,
		)
			? "permanent"
			: "ephemeral";
		if (selectedCategory && selectedCategory !== category) continue;

		selectedCategory = category;
		selectedTags.add(tag);
	}

	return assetTypeTags.filter((tag) => selectedTags.has(tag));
}

export function hasConflictingAssetTypeTags(value: string) {
	const tags = parseTags(value).map((tag) => tag.toLowerCase());
	return (
		permanentTags.some((tag) => tags.includes(tag.toLowerCase())) &&
		ephemeralTags.some((tag) => tags.includes(tag.toLowerCase()))
	);
}
