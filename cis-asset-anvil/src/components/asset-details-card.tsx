import { X } from "lucide-react";
import type { AspectCost } from "./asset-costs";
import { aspectCosts, costIcon, sortAspectCosts } from "./asset-costs";
import { assetKeys, type AssetKey } from "./asset-keys";
import type { Asset } from "./asset-preview";
import { parseTags } from "./asset-tags";
import {
	assetTypeTags,
	ephemeralTags,
	getCompatibleAssetTypeTags,
	hasConflictingAssetTypeTags,
	permanentTags,
} from "./asset-type-tags";
import { Card } from "./ui/card";
import { Checkbox } from "./ui/checkbox";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

interface AssetDetailsCardProps {
	asset: Asset;
	tagInputError: boolean;
	showZeroCost: boolean;
	onAssetChange: (field: AssetKey, value: string) => void;
	onCostChange: (cost: AspectCost[]) => void;
	onShowZeroCostChange: (show: boolean) => void;
	onTagInputErrorChange: (hasError: boolean) => void;
}

function AssetDetailsCard({
	asset,
	tagInputError,
	showZeroCost,
	onAssetChange,
	onCostChange,
	onShowZeroCostChange,
	onTagInputErrorChange,
}: AssetDetailsCardProps) {
	const tags = parseTags(asset.tags);
	const selectedTypeTags = getCompatibleAssetTypeTags(tags);
	const hasPermanentTag = selectedTypeTags.some((tag) =>
		permanentTags.some((permanentTag) => permanentTag === tag),
	);
	const hasEphemeralTag = selectedTypeTags.some((tag) =>
		ephemeralTags.some((ephemeralTag) => ephemeralTag === tag),
	);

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
		onTagInputErrorChange(false);
		onAssetChange(
			assetKeys.tags,
			[...otherTags, ...nextTypeTags].join(", "),
		);
	}

	return (
		<Card className="gap-6">
			<div className="grid gap-2">
				<Label htmlFor="asset-name">Name</Label>
				<Input
					id="asset-name"
					value={asset.name}
					onChange={(event) =>
						onAssetChange(assetKeys.name, event.target.value)
					}
					autoComplete="off"
				/>
			</div>

			<fieldset className="grid gap-3">
				<legend className="text-sm font-medium">Cost</legend>
				<div
					className="flex min-h-10 flex-wrap items-center gap-2"
					aria-label="Current cost"
				>
					{Number(asset.aspectlessCost) > 0 && (
						<button
							type="button"
							className="cost-remove cost-aspectless"
							aria-label="Remove one aspectless cost"
							onClick={() =>
								onAssetChange(
									assetKeys.aspectlessCost,
									String(Number(asset.aspectlessCost) - 1),
								)
							}
						>
							<img src={costIcon("Aspectless")} alt="" />
							<span className="cost-aspectless__value">
								{asset.aspectlessCost}
							</span>
							<X
								className="cost-remove__indicator"
								aria-hidden="true"
							/>
						</button>
					)}
					{sortAspectCosts(asset.cost).map(({ cost, index }) => (
						<button
							key={`${cost}-${index}`}
							type="button"
							className="cost-remove"
							aria-label={`Remove one ${cost} cost`}
							onClick={() =>
								onCostChange(
									asset.cost.filter(
										(_, costIndex) => costIndex !== index,
									),
								)
							}
						>
							<img src={costIcon(cost)} alt="" />
							<X
								className="cost-remove__indicator"
								aria-hidden="true"
							/>
						</button>
					))}
					{asset.cost.length === 0 &&
						Number(asset.aspectlessCost) === 0 && (
							<span className="text-sm text-muted-foreground">
								No cost
							</span>
						)}
				</div>
				<div
					className="flex flex-wrap gap-2"
					aria-label="Add aspect costs"
				>
					{aspectCosts.map((cost) => (
						<button
							key={cost}
							type="button"
							className="cost-add"
							aria-label={`Add one ${cost} cost`}
							title={`Add ${cost}`}
							onClick={() => onCostChange([...asset.cost, cost])}
						>
							<img src={costIcon(cost)} alt="" />
						</button>
					))}
				</div>
				<div className="grid gap-2">
					<Label htmlFor="asset-aspectless-cost">
						Aspectless cost
					</Label>
					<Input
						id="asset-aspectless-cost"
						type="number"
						min="0"
						max="99"
						step="1"
						value={asset.aspectlessCost}
						onChange={(event) => {
							const value = event.target.value;
							if (
								value === "" ||
								(/^\d+$/.test(value) &&
									Number.isSafeInteger(Number(value)))
							) {
								onAssetChange(assetKeys.aspectlessCost, value);
							}
						}}
						onBlur={() => {
							if (asset.aspectlessCost === "")
								onAssetChange(assetKeys.aspectlessCost, "0");
						}}
						autoComplete="off"
					/>
				</div>
				<div className="flex items-center gap-2">
					<Checkbox
						id="asset-show-zero-cost"
						checked={showZeroCost}
						onCheckedChange={(checked) =>
							onShowZeroCostChange(checked === true)
						}
					/>
					<Label
						htmlFor="asset-show-zero-cost"
						className="font-normal"
					>
						Show 0 when there is no cost
					</Label>
				</div>
			</fieldset>

			<div className="grid gap-2">
				<Label htmlFor="asset-artwork">Artwork URL</Label>
				<Input
					id="asset-artwork"
					type="url"
					value={asset.artworkUrl}
					onChange={(event) =>
						onAssetChange(assetKeys.artworkUrl, event.target.value)
					}
				/>
			</div>

			<fieldset className="grid gap-3">
				<legend className="text-sm font-medium">Asset Type Tags</legend>
				<div className="grid grid-cols-2 gap-4">
					<fieldset className="grid content-start gap-2">
						<legend className="mb-1 text-sm font-medium text-muted-foreground">
							Permanent
						</legend>
						{permanentTags.map((tag) => (
							<div className="flex items-center gap-2" key={tag}>
								<Checkbox
									id={`asset-tag-${tag.toLowerCase()}`}
									checked={selectedTypeTags.includes(tag)}
									disabled={hasEphemeralTag}
									onCheckedChange={(checked) =>
										updateTag(tag, checked === true)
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
							<div className="flex items-center gap-2" key={tag}>
								<Checkbox
									id={`asset-tag-${tag.toLowerCase()}`}
									checked={selectedTypeTags.includes(tag)}
									disabled={hasPermanentTag}
									onCheckedChange={(checked) =>
										updateTag(tag, checked === true)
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
						onTagInputErrorChange(false);
						onAssetChange(assetKeys.tags, event.target.value);
					}}
					onBlur={(event) => {
						onTagInputErrorChange(
							hasConflictingAssetTypeTags(
								event.currentTarget.value,
							),
						);
					}}
					aria-invalid={tagInputError}
					aria-describedby={
						tagInputError ? "tags-help tags-error" : "tags-help"
					}
					autoComplete="off"
				/>
				<p id="tags-help" className="text-sm text-muted-foreground">
					Separate tags with commas.
				</p>
				{tagInputError && (
					<p id="tags-error" className="text-sm text-destructive">
						Permanent and Ephemeral tags cannot be combined.
					</p>
				)}
			</div>
		</Card>
	);
}

export default AssetDetailsCard;
