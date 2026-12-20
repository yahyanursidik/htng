import { cues } from "../../lib/calculator-speech";
import { places, type ColumnCalculation, type ColumnStep } from "./column-engine";

// Use the numeric snapshot and arrow targets. Titles can change independently.
export function columnCue(column: ColumnCalculation, step: ColumnStep) {
  const { direction, cues: arrows } = step.guidance;
  const exchange = arrows.find((c) => c.kind === "exchange");
  const divide = column.operation === "divide";
  const place = column.width - 1 - (step.activeColumn ?? column.width - 1);
  if (direction === "check")
    return divide
      ? `Hasil bagi ${column.result}. Sisa ${column.remainder}.`
      : `Hasilnya ${column.result}.`;
  if (!arrows.length) return divide ? cues.read : cues.column;
  if (divide) {
    if (direction === "right") return step.equation + ". " + cues.next;
    if (direction === "up") {
      const target = arrows[0]!.to[0]!;
      const digit = step.rows[target.row]!.cells[target.column]!;
      return digit === "0" ? cues.zero : step.equation.replace(":", ". ") + ". " + cues.above;
    }
    if (exchange) return cues.lower + ". " + step.equation.split(" = ")[1];
    if (step.equation.includes("−")) return cues.remainder + ". " + step.equation;
  }
  if (exchange && direction === "right") return step.equation + ". " + cues.change;
  if (direction === "left") return cues.shift + ". " + step.equation;
  if (exchange && direction === "down") {
    const total = Number(step.equation.split(" = ")[1]);
    const next = places[place + 1]!.name,
      current = places[place]!.name;
    return `${total} ${current} menjadi ${Math.floor(total / 10)} ${next} dan ${total % 10} ${current}.`;
  }
  return step.equation;
}
