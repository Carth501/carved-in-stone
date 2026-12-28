import { useState } from "react";
import AssetPreview from "./asset-preview";
import type { Asset } from "./asset-preview";
import { parseTags } from "./asset-tags";
import "./asset-editor.css";

const permanentTags = ["Creature", "Device", "Effect"] as const;
const ephemeralTags = ["Spell"] as const;
const assetTypeTags = [...permanentTags, ...ephemeralTags];

const initialAsset: Asset = {
	name: "",
	cost: "",
	artwork: "",
	tags: "",
	offense: "0",
	defense: "0",
	regeneration: "0",
};

type AssetTypeTag = (typeof assetTypeTags)[number];

function getCompatibleAssetTypeTags(tags: string[]): AssetTypeTag[] {
	const selectedTags = new Set<AssetTypeTag>();
	let selectedCategory: "permanent" | "ephemeral" | undefined;

	for (const value of tags) {
		const tag = assetTypeTags.find((assetTypeTag) => assetTypeTag.toLowerCase() === value.toLowerCase());
		if (!tag) continue;

		const category = permanentTags.some((permanentTag) => permanentTag === tag) ? "permanent" : "ephemeral";
		if (selectedCategory && selectedCategory !== category) continue;

		selectedCategory = category;
		selectedTags.add(tag);
	}

	return assetTypeTags.filter((tag) => selectedTags.has(tag));
}

function hasConflictingAssetTypeTags(value: string) {
	const tags = parseTags(value).map((tag) => tag.toLowerCase());
	return permanentTags.some((tag) => tags.includes(tag.toLowerCase()))
		&& ephemeralTags.some((tag) => tags.includes(tag.toLowerCase()));
}

function AssetEditor() {
	const [asset, setAsset] = useState(initialAsset);
	const [showCombatValues, setShowCombatValues] = useState(false);
	const [selectedTypeTags, setSelectedTypeTags] = useState<AssetTypeTag[]>([]);
	const [tagInputError, setTagInputError] = useState(false);
	const tags = parseTags(asset.tags);
	const hasCreature = selectedTypeTags.includes("Creature");
	const hasPermanentTag = selectedTypeTags.some((tag) => permanentTags.some((permanentTag) => permanentTag === tag));
	const hasEphemeralTag = selectedTypeTags.some((tag) => ephemeralTags.some((ephemeralTag) => ephemeralTag === tag));
	const displayCombatValues = hasCreature || showCombatValues;

	function updateAsset(field: keyof Asset, value: string) {
		setAsset((current) => ({ ...current, [field]: value }));
	}

	function updateTag(tag: typeof permanentTags[number] | typeof ephemeralTags[number], checked: boolean) {
		const selectedTags = new Set(selectedTypeTags);
		if (checked) {
			const isPermanentTag = permanentTags.some((permanentTag) => permanentTag === tag);
			(isPermanentTag ? ephemeralTags : permanentTags).forEach((exclusiveTag) => selectedTags.delete(exclusiveTag));
			selectedTags.add(tag);
		} else {
			selectedTags.delete(tag);
		}

		const otherTags = tags.filter((currentTag) =>
			!assetTypeTags.some((assetTypeTag) => assetTypeTag.toLowerCase() === currentTag.toLowerCase())
		);
		const nextTypeTags = assetTypeTags.filter((availableTag) => selectedTags.has(availableTag));
		setSelectedTypeTags(nextTypeTags);
		setTagInputError(false);
		updateAsset("tags", [...otherTags, ...nextTypeTags].join(", "));
	}

	function validateTagInput(value: string) {
		const hasError = hasConflictingAssetTypeTags(value);
		setTagInputError(hasError);
		return !hasError;
	}

	return (
		<main className="asset-editor">
			<section className="asset-editor__form-panel" aria-labelledby="editor-heading">
				<h1 id="editor-heading">Asset editor</h1>
				<p>Design your asset and see changes as you go.</p>
				<form
					className="asset-editor__form"
					onSubmit={(event) => {
						event.preventDefault();
						validateTagInput(asset.tags);
					}}
				>
					<label htmlFor="asset-name">Name</label>
					<input id="asset-name" value={asset.name} onChange={(event) => updateAsset("name", event.target.value)} />

					<label htmlFor="asset-cost">Cost</label>
					<textarea id="asset-cost" value={asset.cost} onChange={(event) => updateAsset("cost", event.target.value)} aria-describedby="cost-help" rows={3} />
					<small id="cost-help">Enter one symbol per line, in display order.</small>

					<label htmlFor="asset-artwork">Artwork URL</label>
					<input id="asset-artwork" type="url" value={asset.artwork} onChange={(event) => updateAsset("artwork", event.target.value)} />

					<fieldset className="asset-editor__asset-type-tags">
						<legend>Asset Type Tags</legend>
						<div className="asset-editor__tag-groups">
							<fieldset>
								<legend>Permanent</legend>
								{permanentTags.map((tag) => (
									<label className="asset-editor__tag-option" key={tag}>
										<input
											type="checkbox"
											checked={selectedTypeTags.includes(tag)}
											disabled={hasEphemeralTag}
											onChange={(event) => updateTag(tag, event.target.checked)}
										/>
										{tag}
									</label>
								))}
							</fieldset>
							<fieldset>
								<legend>Ephemeral</legend>
								{ephemeralTags.map((tag) => (
									<label className="asset-editor__tag-option" key={tag}>
										<input
											type="checkbox"
											checked={selectedTypeTags.includes(tag)}
											disabled={hasPermanentTag}
											onChange={(event) => updateTag(tag, event.target.checked)}
										/>
										{tag}
									</label>
								))}
							</fieldset>
						</div>
					</fieldset>

					<label htmlFor="asset-tags">Tags</label>
					<input
						id="asset-tags"
						className={tagInputError ? "asset-editor__tag-input asset-editor__tag-input--error" : "asset-editor__tag-input"}
						value={asset.tags}
						onChange={(event) => {
							const value = event.target.value;
							setTagInputError(false);
							setSelectedTypeTags(getCompatibleAssetTypeTags(parseTags(value)));
							updateAsset("tags", value);
						}}
						onBlur={(event) => validateTagInput(event.currentTarget.value)}
						aria-invalid={tagInputError}
						aria-describedby={tagInputError ? "tags-help tags-error" : "tags-help"}
					/>
					<small id="tags-help">Separate tags with commas.</small>
					{tagInputError && <small id="tags-error" className="asset-editor__tag-error">Permanent and Ephemeral tags cannot be combined.</small>}

					{!hasCreature && (
						<label className="asset-editor__combat-toggle">
							<input
								type="checkbox"
								checked={showCombatValues}
								onChange={(event) => setShowCombatValues(event.target.checked)}
							/>
							Show combat values
						</label>
					)}

					{displayCombatValues && (
						<fieldset className="asset-editor__combat-values">
							<legend>Combat values</legend>
							{(["offense", "defense", "regeneration"] as const).map((field) => (
								<div className="asset-editor__combat-field" key={field}>
									<label htmlFor={`asset-${field}`}>{field[0].toUpperCase() + field.slice(1)}</label>
									<input
										id={`asset-${field}`}
										type="number"
										value={asset[field]}
										onChange={(event) => updateAsset(field, event.target.value)}
										onBlur={(event) => {
											if (event.currentTarget.value === "") updateAsset(field, "0");
										}}
									/>
								</div>
							))}
						</fieldset>
					)}
				</form>
			</section>
			<section className="asset-editor__preview-panel" aria-labelledby="preview-heading">
				<h2 id="preview-heading">Preview</h2>
				<AssetPreview asset={asset} showCombatValues={displayCombatValues} />
			</section>
		</main>
	);
}

export default AssetEditor;
