import { parseTags } from "./asset-tags";
import "./asset-preview.css";

export interface Asset {
	name: string;
	cost: string;
	artwork: string;
	tags: string;
	offense: string;
	defense: string;
	regeneration: string;
}

function AssetPreview({ asset, showCombatValues }: { asset: Asset; showCombatValues: boolean }) {
	const costs = asset.cost.split("\n").map((cost) => cost.trim()).filter(Boolean);
	const tags = parseTags(asset.tags);
	const combatValues = [
		{ label: "Offense", value: asset.offense },
		{ label: "Defense", value: asset.defense },
		{ label: "Regeneration", value: asset.regeneration },
	].filter(({ value }) => value !== "");

	return (
		<article className="asset-card" aria-label="Asset preview">
			<div className="asset-card__body">
				<h3 className="asset-card__name">{asset.name || "Untitled asset"}</h3>
				{asset.artwork.trim() && (
					<img className="asset-card__artwork" src={asset.artwork.trim()} alt="" />
				)}
				{tags.length > 0 && (
					<p className="asset-card__tags">{tags.join(" \u2022 ")}</p>
				)}
				<div className="asset-card__features" aria-label="Features" />
				{showCombatValues && combatValues.length > 0 && (
					<dl className="asset-card__combat">
						{combatValues.map(({ label, value }) => (
							<div key={label}>
								<dt>{label}</dt>
								<dd>{value}</dd>
							</div>
						))}
					</dl>
				)}
			</div>
			{costs.length > 0 && (
				<ul className="asset-card__cost" aria-label="Cost">
					{costs.map((cost, index) => <li key={index}>{cost}</li>)}
				</ul>
			)}
		</article>
	);
}

export default AssetPreview;
