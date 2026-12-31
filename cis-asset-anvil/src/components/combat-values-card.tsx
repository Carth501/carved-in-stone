import { useState } from "react";
import type { Asset } from "./asset-preview";
import { Card } from "./ui/card";
import { Checkbox } from "./ui/checkbox";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

type CombatValueField = "offense" | "defense" | "regeneration";

interface CombatValuesCardProps {
	asset: Asset;
	hasCreature: boolean;
	showCombatValues: boolean;
	displayCombatValues: boolean;
	onAssetChange: (field: CombatValueField, value: number) => void;
	onShowCombatValuesChange: (show: boolean) => void;
}

function CombatValueInput({
	field,
	value,
	onAssetChange,
}: {
	field: CombatValueField;
	value: number;
	onAssetChange: CombatValuesCardProps["onAssetChange"];
}) {
	const [draft, setDraft] = useState<string | null>(null);

	return (
		<div className="grid gap-2">
			<Label htmlFor={`asset-${field}`}>
				{field[0].toUpperCase() + field.slice(1)}
			</Label>
			<Input
				id={`asset-${field}`}
				type="number"
				value={draft ?? value}
				onChange={(event) => {
					const input = event.currentTarget;
					setDraft(input.value);
					if (input.value === "") {
						onAssetChange(field, 0);
					} else if (Number.isFinite(input.valueAsNumber)) {
						onAssetChange(field, input.valueAsNumber);
					}
				}}
				onBlur={() => setDraft(null)}
			/>
		</div>
	);
}

function CombatValuesCard({
	asset,
	hasCreature,
	showCombatValues,
	displayCombatValues,
	onAssetChange,
	onShowCombatValuesChange,
}: CombatValuesCardProps) {
	return (
		<Card className="gap-5">
			{!hasCreature && (
				<div className="flex items-center gap-2">
					<Checkbox
						id="show-combat-values"
						checked={showCombatValues}
						onCheckedChange={(checked) =>
							onShowCombatValuesChange(checked === true)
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
							["offense", "defense", "regeneration"] as const
						).map((field) => (
							<CombatValueInput
								key={field}
								field={field}
								value={asset[field]}
								onAssetChange={onAssetChange}
							/>
						))}
					</div>
				</>
			)}
		</Card>
	);
}

export default CombatValuesCard;
