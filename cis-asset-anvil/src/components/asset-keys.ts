export const assetKeys = {
	name: "name",
	aspectlessCost: "aspectlessCost",
	artworkUrl: "artworkUrl",
	tags: "tags",
} as const;

export type AssetKey = (typeof assetKeys)[keyof typeof assetKeys];
