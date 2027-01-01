import { useState } from "react";
import type { AspectCost } from "./asset-costs";
import AssetDetailsCard from "./asset-details-card";
import "./asset-editor.css";
import { assetKeys } from "./asset-keys";
import type { Asset, FeatureBlock } from "./asset-preview";
import AssetPreview from "./asset-preview";
import { hasCreatureTag, parseTags } from "./asset-tags";
import {
	getCompatibleAssetTypeTags,
	hasConflictingAssetTypeTags,
} from "./asset-type-tags";
import CombatValuesCard from "./combat-values-card";

const initialAsset: Asset = {
	name: "",
	cost: [],
	aspectlessCost: "0",
	[assetKeys.artworkUrl]: "",
	tags: "",
	offense: 0,
	defense: 0,
	regeneration: 0,
};

const sampleFeatures: FeatureBlock[] = [
	{
		type: "paragraph",
		runs: [
			{ text: "Bloom ", bold: true },
			{
				text: "{b}: Gain strength from your surroundings.",
				italic: true,
			},
		],
	},
	{
		type: "list",
		items: [
			[{ text: "Protect an allied asset." }],
			[{ text: "Spend {b} to restore its defense." }],
		],
	},
];

function AssetEditor() {
	const [asset, setAsset] = useState(initialAsset);
	const [showCombatValues, setShowCombatValues] = useState(false);
	const [showZeroCost, setShowZeroCost] = useState(false);
	const [tagInputError, setTagInputError] = useState(false);
	const selectedTypeTags = getCompatibleAssetTypeTags(parseTags(asset.tags));
	const hasCreature = hasCreatureTag(selectedTypeTags);
	const displayCombatValues = hasCreature || showCombatValues;

	function updateAsset<Field extends Exclude<keyof Asset, "cost">>(
		field: Field,
		value: Asset[Field],
	) {
		setAsset((current) => ({ ...current, [field]: value }));
	}

	function updateCost(cost: AspectCost[]) {
		setAsset((current) => ({ ...current, cost }));
	}

	return (
		<main className="asset-editor">
			<section
				className="asset-editor__form-panel"
				aria-labelledby="editor-heading"
			>
				<h1
					id="editor-heading"
					className="mb-2 text-4xl font-semibold tracking-tight text-foreground"
				>
					Asset editor
				</h1>
				<p className="text-muted-foreground">
					Design your asset and see changes as you go.
				</p>
				<form
					className="mt-8 grid gap-4"
					onSubmit={(event) => {
						event.preventDefault();
						setTagInputError(
							hasConflictingAssetTypeTags(asset.tags),
						);
					}}
				>
					<AssetDetailsCard
						asset={asset}
						tagInputError={tagInputError}
						showZeroCost={showZeroCost}
						onAssetChange={updateAsset}
						onCostChange={updateCost}
						onShowZeroCostChange={setShowZeroCost}
						onTagInputErrorChange={setTagInputError}
					/>
					<CombatValuesCard
						asset={asset}
						hasCreature={hasCreature}
						showCombatValues={showCombatValues}
						displayCombatValues={displayCombatValues}
						onAssetChange={updateAsset}
						onShowCombatValuesChange={setShowCombatValues}
					/>
				</form>
			</section>
			<section
				className="asset-editor__preview-panel"
				aria-labelledby="preview-heading"
			>
				<h2 id="preview-heading">Preview</h2>
				<AssetPreview
					asset={asset}
					features={sampleFeatures}
					showCombatValues={displayCombatValues}
					showZeroCost={showZeroCost}
				/>
			</section>
		</main>
	);
}

export default AssetEditor;
