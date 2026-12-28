import { useState } from "react";
import AssetPreview from "./asset-preview";
import type { Asset } from "./asset-preview";
import { hasCreatureTag, parseTags } from "./asset-tags";
import "./asset-editor.css";

const permanentTags = ["Creature", "Device", "Effect"] as const;
const ephemeralTags = ["Spell"] as const;

const initialAsset: Asset = {
	name: "",
	cost: "",
	artwork: "",
	tags: "",
	offense: "0",
	defense: "0",
	regeneration: "0",
};

function AssetEditor() {
	const [asset, setAsset] = useState(initialAsset);
	const [showCombatValues, setShowCombatValues] = useState(false);
	const tags = parseTags(asset.tags);
	const hasCreature = hasCreatureTag(tags);
	const hasPermanentTag = permanentTags.some((tag) => tags.includes(tag));
	const hasEphemeralTag = ephemeralTags.some((tag) => tags.includes(tag));
	const displayCombatValues = hasCreature || showCombatValues;

	function updateAsset(field: keyof Asset, value: string) {
		setAsset((current) => ({ ...current, [field]: value }));
	}

	function updateTag(tag: typeof permanentTags[number] | typeof ephemeralTags[number], checked: boolean) {
		const selectedTags = new Set(parseTags(asset.tags));
		if (checked) {
			const isPermanentTag = permanentTags.some((permanentTag) => permanentTag === tag);
			(isPermanentTag ? ephemeralTags : permanentTags).forEach((exclusiveTag) => selectedTags.delete(exclusiveTag));
			selectedTags.add(tag);
		} else {
			selectedTags.delete(tag);
		}

		const nextTags = [...permanentTags, ...ephemeralTags].filter((availableTag) => selectedTags.has(availableTag));
		updateAsset("tags", nextTags.join(", "));
	}

	return (
		<main className="asset-editor">
			<section className="asset-editor__form-panel" aria-labelledby="editor-heading">
				<h1 id="editor-heading">Asset editor</h1>
				<p>Design your asset and see changes as you go.</p>
				<form className="asset-editor__form" onSubmit={(event) => event.preventDefault()}>
					<label htmlFor="asset-name">Name</label>
					<input id="asset-name" value={asset.name} onChange={(event) => updateAsset("name", event.target.value)} />

					<label htmlFor="asset-cost">Cost</label>
					<textarea id="asset-cost" value={asset.cost} onChange={(event) => updateAsset("cost", event.target.value)} aria-describedby="cost-help" rows={3} />
					<small id="cost-help">Enter one symbol per line, in display order.</small>

					<label htmlFor="asset-artwork">Artwork URL</label>
					<input id="asset-artwork" type="url" value={asset.artwork} onChange={(event) => updateAsset("artwork", event.target.value)} />

					<div className="asset-editor__tag-groups">
						<fieldset>
							<legend>Permanent</legend>
							{permanentTags.map((tag) => (
								<label className="asset-editor__tag-option" key={tag}>
									<input
										type="checkbox"
										checked={tags.includes(tag)}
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
										checked={tags.includes(tag)}
										disabled={hasPermanentTag}
										onChange={(event) => updateTag(tag, event.target.checked)}
									/>
									{tag}
								</label>
							))}
						</fieldset>
					</div>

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
