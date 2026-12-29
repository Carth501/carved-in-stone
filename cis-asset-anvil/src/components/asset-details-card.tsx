import type { Asset } from "./asset-preview";
import {
	assetTypeTags,
	ephemeralTags,
	getCompatibleAssetTypeTags,
	hasConflictingAssetTypeTags,
	permanentTags,
} from "./asset-type-tags";
import { parseTags } from "./asset-tags";
import { Card } from "./ui/card";
import { Checkbox } from "./ui/checkbox";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";

interface AssetDetailsCardProps {
	asset: Asset;
	tagInputError: boolean;
	onAssetChange: (field: keyof Asset, value: string) => void;
	onTagInputErrorChange: (hasError: boolean) => void;
}

function AssetDetailsCard({
	asset,
	tagInputError,
	onAssetChange,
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

	function updateTag(tag: (typeof permanentTags)[number] | (typeof ephemeralTags)[number], checked: boolean) {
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
		onAssetChange("tags", [...otherTags, ...nextTypeTags].join(", "));
	}

	return (
		<Card className="gap-6">
			<div className="grid gap-2">
				<Label htmlFor="asset-name">Name</Label>
				<Input
					id="asset-name"
					value={asset.name}
					onChange={(event) => onAssetChange("name", event.target.value)}
					autoComplete="off"
				/>
			</div>

			<div className="grid gap-2">
				<Label htmlFor="asset-cost">Cost</Label>
				<Textarea
					id="asset-cost"
					value={asset.cost}
					onChange={(event) => onAssetChange("cost", event.target.value)}
					aria-describedby="cost-help"
					rows={3}
				/>
				<p id="cost-help" className="text-sm text-muted-foreground">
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
						onAssetChange("artwork", event.target.value)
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
						onAssetChange("tags", event.target.value);
					}}
					onBlur={(event) => {
						onTagInputErrorChange(
							hasConflictingAssetTypeTags(event.currentTarget.value),
						);
					}}
					aria-invalid={tagInputError}
					aria-describedby={tagInputError ? "tags-help tags-error" : "tags-help"}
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
