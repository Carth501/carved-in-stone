import {
	Fragment,
	useLayoutEffect,
	useRef,
	useState,
	type CSSProperties,
} from "react";
import { getAssetBackground } from "./asset-background";
import type { AspectCost } from "./asset-costs";
import { aspectCosts, costIcon, sortAspectCosts } from "./asset-costs";
import "./asset-preview.css";
import { parseTags } from "./asset-tags";

export interface Asset {
	name: string;
	cost: AspectCost[];
	aspectlessCost: string;
	artworkUrl: string;
	tags: string;
	offense: number;
	defense: number;
	regeneration: number;
}

interface FeatureRun {
	text: string;
	bold?: boolean;
	italic?: boolean;
}

export type FeatureBlock =
	| { type: "paragraph"; runs: FeatureRun[] }
	| { type: "list"; items: FeatureRun[][] };

function renderFeatureRuns(runs: FeatureRun[]) {
	return runs.map((run, index) => {
		const content = run.text
			.split(/(\{[a-z]\})/gi)
			.map((part, partIndex) => {
				const aspect = /^\{[a-z]\}$/i.test(part)
					? aspectCosts.find(
							(cost) =>
								cost[0].toLowerCase() === part[1].toLowerCase(),
						)
					: undefined;
				return aspect ? (
					<img
						key={partIndex}
						className="asset-card__feature-icon"
						src={costIcon(aspect)}
						alt={aspect}
					/>
				) : (
					<Fragment key={partIndex}>{part}</Fragment>
				);
			});

		return (
			<Fragment key={index}>
				{run.bold ? (
					<strong>{run.italic ? <em>{content}</em> : content}</strong>
				) : run.italic ? (
					<em>{content}</em>
				) : (
					content
				)}
			</Fragment>
		);
	});
}

function AssetPreview({
	asset,
	features,
	showCombatValues,
	showZeroCost,
}: {
	asset: Asset;
	features: FeatureBlock[];
	showCombatValues: boolean;
	showZeroCost: boolean;
}) {
	const featureAreaRef = useRef<HTMLDivElement>(null);
	const featureTextRef = useRef<HTMLDivElement>(null);
	const combatRef = useRef<HTMLDListElement>(null);
	const cardRef = useRef<HTMLElement>(null);
	const [combatSize, setCombatSize] = useState({ width: 0, height: 0 });
	const [featuresOverflow, setFeaturesOverflow] = useState(false);
	const [detailsOverflow, setDetailsOverflow] = useState(false);
	const tags = parseTags(asset.tags);
	const showZeroAspectlessCost =
		showZeroCost &&
		asset.cost.length === 0 &&
		Number(asset.aspectlessCost) === 0;
	const showAspectlessCost =
		Number(asset.aspectlessCost) > 0 || showZeroAspectlessCost;
	const hasCost = asset.cost.length > 0 || showAspectlessCost;
	const combatValues = [
		{ label: "Offense", value: asset.offense },
		{ label: "Defense", value: asset.defense },
		{ label: "Regeneration", value: asset.regeneration },
	];
	const featureStyle: CSSProperties &
		Record<"--combat-width" | "--combat-height", string> = {
		"--combat-width": `${combatSize.width}px`,
		"--combat-height": `${combatSize.height}px`,
	};

	useLayoutEffect(() => {
		const area = featureAreaRef.current;
		const text = featureTextRef.current;
		if (!area || !text) return;

		let frame = 0;
		let active = true;
		const measure = () => {
			if (!active) return;
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(() => {
				const combat = combatRef.current;
				const width = combat?.offsetWidth ?? 0;
				const height = combat?.offsetHeight ?? 0;
				setCombatSize((current) =>
					current.width === width && current.height === height
						? current
						: { width, height },
				);
				setFeaturesOverflow(
					text.scrollHeight > text.clientHeight ||
						text.scrollWidth > text.clientWidth,
				);
				const details = cardRef.current?.querySelectorAll(
					".asset-card__name, .asset-card__tags, .asset-card__cost, .asset-card__combat",
				);
				setDetailsOverflow(
					Array.from(details ?? []).some(
						(detail) =>
							detail.scrollHeight > detail.clientHeight ||
							detail.scrollWidth > detail.clientWidth,
					),
				);
			});
		};
		const observer = new ResizeObserver(measure);
		observer.observe(area);
		observer.observe(text);
		if (combatRef.current) observer.observe(combatRef.current);
		document.fonts.addEventListener("loadingdone", measure);
		void document.fonts.ready.then(measure);
		measure();

		return () => {
			active = false;
			observer.disconnect();
			document.fonts.removeEventListener("loadingdone", measure);
			cancelAnimationFrame(frame);
		};
	}, [
		asset.name,
		asset.tags,
		asset.cost,
		asset.aspectlessCost,
		asset.offense,
		asset.defense,
		asset.regeneration,
		combatSize.width,
		combatSize.height,
		features,
		showCombatValues,
		showZeroCost,
	]);

	return (
		<>
			<article
				ref={cardRef}
				className={`asset-card${showCombatValues ? " asset-card--combat" : ""}${hasCost ? "" : " asset-card--no-cost"}`}
				style={{ ...getAssetBackground(asset.cost), ...featureStyle }}
				aria-label="Asset preview"
			>
				<div className="asset-card__body">
					<h3 className="asset-card__name">
						{asset.name || "Untitled asset"}
					</h3>
					{asset.artworkUrl.trim() && (
						<img
							className="asset-card__artwork"
							src={asset.artworkUrl.trim()}
							alt=""
						/>
					)}
					{tags.length > 0 && (
						<p className="asset-card__tags">
							{tags.join(" \u2022 ")}
						</p>
					)}
					<div
						ref={featureAreaRef}
						className={`asset-card__feature-area${showCombatValues ? " asset-card__feature-area--combat" : ""}`}
					>
						<div
							className="asset-card__features"
							aria-label="Features"
						>
							<div
								ref={featureTextRef}
								className="asset-card__feature-text"
							>
								{showCombatValues && (
									<span
										className="asset-card__feature-exclusion"
										aria-hidden="true"
									/>
								)}
								{features.map((block, index) =>
									block.type === "paragraph" ? (
										<p key={index}>
											{renderFeatureRuns(block.runs)}
										</p>
									) : (
										<ul key={index}>
											{block.items.map(
												(item, itemIndex) => (
													<li key={itemIndex}>
														{renderFeatureRuns(
															item,
														)}
													</li>
												),
											)}
										</ul>
									),
								)}
							</div>
						</div>
						{showCombatValues && combatValues.length > 0 && (
							<dl ref={combatRef} className="asset-card__combat">
								{combatValues.map(({ label, value }) => (
									<div key={label}>
										<dd>
											{label === "Regeneration" &&
											value > 0
												? "+"
												: ""}
											{value}
										</dd>
									</div>
								))}
							</dl>
						)}
					</div>
				</div>
				{hasCost && (
					<div className="asset-card__cost-container">
						<div>
							<ul className="asset-card__cost" aria-label="Cost">
								{showAspectlessCost && (
									<li className="asset-card__aspectless-cost">
										<img
											src={costIcon("Aspectless")}
											alt=""
										/>
										<span
											aria-label={`${showZeroAspectlessCost ? "0" : asset.aspectlessCost} aspectless cost`}
										>
											{showZeroAspectlessCost
												? "0"
												: asset.aspectlessCost}
										</span>
									</li>
								)}
								{sortAspectCosts(asset.cost).map(
									({ cost, index }) => (
										<li key={`${cost}-${index}`}>
											<img
												src={costIcon(cost)}
												alt={`${cost} cost`}
											/>
										</li>
									),
								)}
							</ul>
						</div>
					</div>
				)}
			</article>
			{featuresOverflow && (
				<p className="asset-card__overflow-warning" role="status">
					Some feature text does not fit in the card preview.
				</p>
			)}
			{detailsOverflow && (
				<p className="asset-card__overflow-warning" role="status">
					Some card details do not fit in the card preview.
				</p>
			)}
		</>
	);
}

export default AssetPreview;
