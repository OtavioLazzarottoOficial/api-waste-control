export type Turn = "AFTERNOON" | "DINNER";

/** AFTERNOON = Almoço, DINNER = Jantar (mesmo significado usado pelo backend e pelo PDF). */
const TURN_LABELS: Record<Turn, string> = {
  AFTERNOON: "Almoço",
  DINNER: "Jantar",
};

export const TURN_OPTIONS: { value: Turn; label: string }[] = [
  { value: "AFTERNOON", label: TURN_LABELS.AFTERNOON },
  { value: "DINNER", label: TURN_LABELS.DINNER },
];

export function turnLabel(turn: string | undefined | null): string {
  return turn && turn in TURN_LABELS ? TURN_LABELS[turn as Turn] : "Turno desconhecido";
}
