import { useState } from "react";
import "./asset-editor.css";
import type { Asset } from "./asset-preview";
import AssetPreview from "./asset-preview";
import { parseTags } from "./asset-tags";
import { Card } from "./ui/card";
import { Checkbox } from "./ui/checkbox";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";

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

function hasConflictingAssetTypeTags(value: string) {
	const tags = parseTags(value).map((tag) => tag.toLowerCase());
	return (
		permanentTags.some((tag) => tags.includes(tag.toLowerCase())) &&
		ephemeralTags.some((tag) => tags.includes(tag.toLowerCase()))
	);
}

function AssetEditor() {
	const [asset, setAsset] = useState(initialAsset);
	const [showCombatValues, setShowCombatValues] = useState(false);
	const [selectedTypeTags, setSelectedTypeTags] = useState<AssetTypeTag[]>(
		[],
	);
	const [tagInputError, setTagInputError] = useState(false);
	const tags = parseTags(asset.tags);
	const hasCreature = selectedTypeTags.includes("Creature");
	const hasPermanentTag = selectedTypeTags.some((tag) =>
		permanentTags.some((permanentTag) => permanentTag === tag),
	);
	const hasEphemeralTag = selectedTypeTags.some((tag) =>
		ephemeralTags.some((ephemeralTag) => ephemeralTag === tag),
	);
	const displayCombatValues = hasCreature || showCombatValues;

	function updateAsset(field: keyof Asset, value: string) {
		setAsset((current) => ({ ...current, [field]: value }));
	}

	function updateTag(
		tag: (typeof permanentTags)[number] | (typeof ephemeralTags)[number],
		checked: boolean,
	) {
		const selectedTags = new Set(selectedTypeTags);
		if (checked) {
			const isPermanentTag = permanentTags.some(
				(permanentTag) => permanentTag === tag,
			);
			(isPermanentTag ? ephemeralTags : permanentTags).forEach(
				(exclusiveTag) => selectedTags.delete(exclusiveTag),
			);
			selectedTags.add(tag);
		} else {
			selectedTags.delete(tag);
		}

		const otherTags = tags.filter(
			(currentTag) =>
				!assetTypeTags.some(
					(assetTypeTag) =>
						assetTypeTag.toLowerCase() === currentTag.toLowerCase(),
				),
		);
		const nextTypeTags = assetTypeTags.filter((availableTag) =>
			selectedTags.has(availableTag),
		);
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
						validateTagInput(asset.tags);
					}}
				>
					<Card className="gap-6">
						<div className="grid gap-2">
							<Label htmlFor="asset-name">Name</Label>
							<Input
								id="asset-name"
								value={asset.name}
								onChange={(event) =>
									updateAsset("name", event.target.value)
								}
								autoComplete="off"
							/>
						</div>

						<div className="grid gap-2">
							<Label htmlFor="asset-cost">Cost</Label>
							<Textarea
								id="asset-cost"
								value={asset.cost}
								onChange={(event) =>
									updateAsset("cost", event.target.value)
								}
								aria-describedby="cost-help"
								rows={3}
							/>
							<p
								id="cost-help"
								className="text-sm text-muted-foreground"
							>
								Enter one symbol per line, in display order.
							</p>
						</div>

						<div className="grid gap-2">
							<Label htmlFor="asset-artwork">Artwork URL</Label>
							<Input
								id="asset-artwork"
								type="url"
								value={asset.artwork}
								onChange={(event) =>
									updateAsset("artwork", event.target.value)
								}
							/>
						</div>

						<fieldset className="grid gap-3">
							<legend className="text-sm font-medium">
								Asset Type Tags
							</legend>
							<div className="grid grid-cols-2 gap-4">
								<fieldset className="grid content-start gap-2">
									<legend className="mb-1 text-sm font-medium text-muted-foreground">
										Permanent
									</legend>
									{permanentTags.map((tag) => (
										<div
											className="flex items-center gap-2"
											key={tag}
										>
											<Checkbox
												id={`asset-tag-${tag.toLowerCase()}`}
												checked={selectedTypeTags.includes(
													tag,
												)}
												disabled={hasEphemeralTag}
												onCheckedChange={(checked) =>
													updateTag(
														tag,
														checked === true,
													)
												}
											/>
											<Label
												htmlFor={`asset-tag-${tag.toLowerCase()}`}
												className="font-normal"
											>
												{tag}
											</Label>
										</div>
									))}
								</fieldset>
								<fieldset className="grid content-start gap-2">
									<legend className="mb-1 text-sm font-medium text-muted-foreground">
										Ephemeral
									</legend>
									{ephemeralTags.map((tag) => (
										<div
											className="flex items-center gap-2"
											key={tag}
										>
											<Checkbox
												id={`asset-tag-${tag.toLowerCase()}`}
												checked={selectedTypeTags.includes(
													tag,
												)}
												disabled={hasPermanentTag}
												onCheckedChange={(checked) =>
													updateTag(
														tag,
														checked === true,
													)
												}
											/>
											<Label
												htmlFor={`asset-tag-${tag.toLowerCase()}`}
												className="font-normal"
											>
												{tag}
											</Label>
										</div>
									))}
								</fieldset>
							</div>
						</fieldset>

						<div className="grid gap-2">
							<Label htmlFor="asset-tags">Tags</Label>
							<Input
								id="asset-tags"
								value={asset.tags}
								onChange={(event) => {
									const value = event.target.value;
									setTagInputError(false);
									setSelectedTypeTags(
										getCompatibleAssetTypeTags(
											parseTags(value),
										),
									);
									updateAsset("tags", value);
								}}
								onBlur={(event) =>
									validateTagInput(event.currentTarget.value)
								}
								aria-invalid={tagInputError}
								aria-describedby={
									tagInputError
										? "tags-help tags-error"
										: "tags-help"
								}
								autoComplete="off"
							/>
							<p
								id="tags-help"
								className="text-sm text-muted-foreground"
							>
								Separate tags with commas.
							</p>
							{tagInputError && (
								<p
									id="tags-error"
									className="text-sm text-destructive"
								>
									Permanent and Ephemeral tags cannot be
									combined.
								</p>
							)}
						</div>
					</Card>

					<Card className="gap-5">
						{!hasCreature && (
							<div className="flex items-center gap-2">
								<Checkbox
									id="show-combat-values"
									checked={showCombatValues}
									onCheckedChange={(checked) =>
										setShowCombatValues(checked === true)
									}
								/>
								<Label
									htmlFor="show-combat-values"
									className="font-normal"
								>
									Show combat values
								</Label>
							</div>
						)}

						{displayCombatValues && (
							<>
								<h2 className="text-lg font-semibold text-foreground">
									Combat values
								</h2>
								<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
									{(
										[
											"offense",
											"defense",
											"regeneration",
										] as const
									).map((field) => (
										<div className="grid gap-2" key={field}>
											<Label htmlFor={`asset-${field}`}>
												{field[0].toUpperCase() +
													field.slice(1)}
											</Label>
											<Input
												id={`asset-${field}`}
												type="number"
												value={asset[field]}
												onChange={(event) =>
													updateAsset(
														field,
														event.target.value,
													)
												}
												onBlur={(event) => {
													if (
														event.currentTarget
															.value === ""
													)
														updateAsset(field, "0");
												}}
											/>
										</div>
									))}
								</div>
							</>
						)}
					</Card>
				</form>
			</section>
			<section
				className="asset-editor__preview-panel"
				aria-labelledby="preview-heading"
			>
				<h2 id="preview-heading">Preview</h2>
				<AssetPreview
					asset={asset}
					showCombatValues={displayCombatValues}
				/>
			</section>
		</main>
	);
}

export default AssetEditor;
