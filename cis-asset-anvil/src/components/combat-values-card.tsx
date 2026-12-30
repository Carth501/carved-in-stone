import type { Asset } from "./asset-preview";
import { Card } from "./ui/card";
import { Checkbox } from "./ui/checkbox";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

interface CombatValuesCardProps {
	asset: Asset;
	hasCreature: boolean;
	showCombatValues: boolean;
	displayCombatValues: boolean;
	onAssetChange: (field: Exclude<keyof Asset, "cost">, value: string) => void;
	onShowCombatValuesChange: (show: boolean) => void;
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
							<div className="grid gap-2" key={field}>
								<Label htmlFor={`asset-${field}`}>
									{field[0].toUpperCase() + field.slice(1)}
								</Label>
								<Input
									id={`asset-${field}`}
									type="number"
									value={asset[field]}
									onChange={(event) =>
										onAssetChange(field, event.target.value)
									}
									onBlur={(event) => {
										if (event.currentTarget.value === "") {
											onAssetChange(field, "0");
										}
									}}
								/>
							</div>
						))}
					</div>
				</>
			)}
		</Card>
	);
}

export default CombatValuesCard;
