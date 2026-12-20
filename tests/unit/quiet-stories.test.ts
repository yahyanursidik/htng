import { describe, it, expect } from "vitest";
import { examples, exercise, workedExample } from "../../src/learning/visual-examples/engine";
import { exampleStory } from "../../src/learning/visual-examples/story";
import { calculate, operations, type Operation } from "../../src/learning/calculator/engine";
import { calculateColumn, columnExamples } from "../../src/learning/calculator/column-engine";
import { calculationStory } from "../../src/learning/calculator/story";
import { columnCue } from "../../src/learning/calculator/column-coach";
import { numberClips } from "../../src/lib/number-audio";
import { numeral } from "../../src/learning/curriculum/story";

describe("Examples and exercises use a reversible model", () => {
  it("matches the curriculum, including numerator versus decimal and groups versus items", () => {
    expect(examples).toHaveLength(60);
    for (const entry of examples) {
      for (const question of [workedExample(entry), exercise(entry, 0), exercise(entry, 1)]) {
        const saved = JSON.stringify(question);
        const path = exampleStory(entry, question);
        expect(path.frames.at(-1)?.value, entry.id).toBe(numeral(question.question.expected));
        expect(path.frames.every((f) => f.words.length > 0)).toBe(true);
        expect(JSON.stringify(question)).toBe(saved);
        if (entry.concept === "pembagian")
          for (const { picture } of path.frames) {
            const [pool, ...groups] = picture.panels!;
            expect(new Set(groups.map((p) => p.count)).size).toBe(1);
            expect(pool!.count + groups.reduce((sum, p) => sum + p.count, 0)).toBe(
              question.question.model.values[0],
            );
          }
        if (entry.concept === "pecahan-senilai") {
          const [a, b] = question.panels;
          expect(a!.count * b!.denominator!).toBe(b!.count * a!.denominator!);
          expect(path.frames.at(-1)?.picture.counted).toBe(b!.count);
        }
      }
    }
  });
});

describe("Private calculator prompts", () => {
  it("rejects free text and distinguishes a minus sign from subtraction", () => {
    expect(() => numberClips("Budi")).toThrow();
    expect(numberClips("(−5) − (−8) = 3")).toEqual([
      "negatif",
      "lima",
      "dikurangi",
      "negatif",
      "delapan",
      "sama dengan",
      "tiga",
    ]);
    expect(numberClips("4,025")).toEqual(["empat", "koma", "nol", "dua", "lima"]);
    expect(numberClips("1/3")).toEqual(["satu", "per", "tiga"]);
  });
  it("stays bounded and says exact answers for whole, fractional and signed operands", () => {
    const kinds = new Set();
    for (const op of Object.keys(operations) as Operation[]) {
      for (const [first, second] of [
        ["0", "0"],
        ["0", "7"],
        ["2", "0"],
        ["4", "2"],
        ["17", "4"],
        ["1", "3"],
        ["-5", "-8"],
        ["-1", "1"],
        ["1", "5"],
        ["19", "0"],
        ["4", "-2"],
        ["52", "28"],
        ["28", "17"],
        ["12", "4"],
        ["1,25", "0,75"],
        ["0,3", "0,1"],
        ["-1001", "9999"],
        ["999999,999", "999999,999"],
        ["12345.001", "0,003"],
        ["120000", "1001"],
        ["33", "11"],
      ] as const) {
        const response = calculate(first, op, second);
        if (!response.ok) {
          expect(op).toBe("divide");
          expect(second).toBe("0");
          continue;
        }
        const c = response.calculation;
        const model = calculationStory(first, op, second, c);
        kinds.add(model.first.kind);
        expect(model.frames.length).toBeLessThan(32);
        expect(model.frames.at(-1)?.value, c.expression).toBe(c.exact);
        for (const line of [model.equation!, ...model.frames.map((f) => f.spoken)])
          expect(numberClips(line).length, line).toBeGreaterThan(0);
        const end = model.frames.at(-1)!.scene;
        if (end.kind === "blocks") expect(end.tens * 10 + end.ones).toBe(Number(c.exact));
        if (end.kind === "grid") expect(end.filled / end.scale).toBe(Number(c.exact.replace(",", ".")));
        if (end.kind === "share") expect(end.groups * end.per + (end.total % end.groups)).toBe(end.total);
        if (end.kind === "rows") expect(end.lit * end.each).toBe(Number(c.exact));
      }
    }
    expect(kinds.size).toBe(7);
  });
  it("can read exchange, shift, written zero, and remainder from every column snapshot", () => {
    for (const [first, op, second] of [
      ...columnExamples,
      ["9999", "multiply", "999"],
      ["0", "divide", "99"],
      ["9090", "subtract", "9001"],
      ["99", "add", "99"],
    ] as const) {
      const response = calculateColumn(first, op, second);
      if (!response.ok) throw new Error(response.message);
      for (const step of response.column.steps) {
        const line = columnCue(response.column, step);
        expect(numberClips(line).length, line).toBeGreaterThan(0);
        if (step.title === "Bagi bagian 0") expect(line).toContain("nol");
      }
    }
  });
});
