import { partTypeLabel, type OnChainPart } from "../../../metadata/metadata";

const LEVEL: Record<string, number> = { Occasion: 1, "Reconditionnée": 2, "Certifiée": 3 };

/** Category label with its trust level (1 to 3). */
export function PartTypeBadge({ partType }: { partType: OnChainPart["partType"] }) {
  const label = partTypeLabel(partType);
  const level = LEVEL[label];
  return (
    <span className={`badge badge--level-${level}`} title={`Niveau ${level} sur 3`}>
      {label}
    </span>
  );
}
