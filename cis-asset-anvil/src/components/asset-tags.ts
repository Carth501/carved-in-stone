export function parseTags(tags: string) {
	return tags.split(",").map((tag) => tag.trim()).filter(Boolean);
}

export function hasCreatureTag(tags: string[]) {
	return tags.some((tag) => tag.toLowerCase() === "creature");
}
