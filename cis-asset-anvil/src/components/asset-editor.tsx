import { useState } from "react";
import AssetPreview from "./asset-preview";
import type { Asset } from "./asset-preview";
import { hasCreatureTag, parseTags } from "./asset-tags";
import "./asset-editor.css";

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
	const hasCreature = hasCreatureTag(parseTags(asset.tags));
	const displayCombatValues = hasCreature || showCombatValues;

	function updateAsset(field: keyof Asset, value: string) {
		setAsset((current) => ({ ...current, [field]: value }));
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

					<label htmlFor="asset-tags">Tags</label>
					<input id="asset-tags" value={asset.tags} onChange={(event) => updateAsset("tags", event.target.value)} aria-describedby="tags-help" />
					<small id="tags-help">Separate tags with commas.</small>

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
						<fieldset>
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
