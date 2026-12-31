import type { AspectCost } from "./asset-costs";
import { costIcon } from "./asset-costs";
import "./asset-preview.css";
import { parseTags } from "./asset-tags";

export interface Asset {
	name: string;
	cost: AspectCost[];
	aspectlessCost: string;
	artwork: string;
	tags: string;
	offense: number;
	defense: number;
	regeneration: number;
}

function AssetPreview({
	asset,
	showCombatValues,
}: {
	asset: Asset;
	showCombatValues: boolean;
}) {
	const tags = parseTags(asset.tags);
	const aspect = new Set(asset.cost).size === 1 ? asset.cost[0] : undefined;
	const combatValues = [
		{ label: "Offense", value: asset.offense },
		{ label: "Defense", value: asset.defense },
		{ label: "Regeneration", value: asset.regeneration },
	];

	return (
		<article
			className="asset-card"
			style={
				aspect
					? {
							backgroundColor: `var(--aspect-${aspect.toLowerCase()})`,
						}
					: undefined
			}
			aria-label="Asset preview"
		>
			<div className="asset-card__body">
				<h3 className="asset-card__name">
					{asset.name || "Untitled asset"}
				</h3>
				{asset.artwork.trim() && (
					<img
						className="asset-card__artwork"
						src={asset.artwork.trim()}
						alt=""
					/>
				)}
				{tags.length > 0 && (
					<p className="asset-card__tags">{tags.join(" \u2022 ")}</p>
				)}
				<div className="asset-card__features" aria-label="Features" />
				{showCombatValues && combatValues.length > 0 && (
					<dl className="asset-card__combat">
						{combatValues.map(({ label, value }) => (
							<div key={label}>
								<dd>
									{label === "Regeneration" && value > 0
										? "+"
										: ""}
									{value}
								</dd>
							</div>
						))}
					</dl>
				)}
			</div>
			{(asset.cost.length > 0 || Number(asset.aspectlessCost) > 0) && (
				<ul className="asset-card__cost" aria-label="Cost">
					{asset.cost.map((cost, index) => (
						<li key={`${cost}-${index}`}>
							<img src={costIcon(cost)} alt={`${cost} cost`} />
						</li>
					))}
					{Number(asset.aspectlessCost) > 0 && (
						<li className="asset-card__aspectless-cost">
							<img src={costIcon("Aspectless")} alt="" />
							<span
								aria-label={`${asset.aspectlessCost} aspectless cost`}
							>
								{asset.aspectlessCost}
							</span>
						</li>
					)}
				</ul>
			)}
		</article>
	);
}

export default AssetPreview;
