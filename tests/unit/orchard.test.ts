import {describe, expect, it} from "vitest";
import {change, describe as scene, start} from "../../src/learning/orchard/engine";
import {spokenMath} from "../../src/lib/read-aloud";

describe("petik apel", () => {
  it("combines and removes actual fruit in every variation, then starts over", () => {
    let state=start;
    for(const [first,sum,rest] of [[3,5,4],[2,4,3],[3,4,3],[2,5,4]] as const) {
      for(const expected of [first,sum,rest]) {
        const initial=scene(state);
        const before=change(state,{type:"move",id:0});
        expect(change(before,{type:"move",id:0})).toBe(before);
        expect(change(before,{type:"repeat"})).toEqual(state);
        for(let id=initial.target-1;id>=0;id--) state=change(state,{type:"move",id});
        const view=scene(state);
        expect(view.asking).toBe(true);
        expect(view.red+view.yellow).toBe(expected);
        expect(new Set(view.choices).size).toBe(3);
        expect(view.choices).toContain(expected);
        expect(Math.min(...view.choices)).toBeGreaterThanOrEqual(0);
        state=change(state,{type:"choose",value:view.choices.find(n=>n!==expected)!});
        expect(scene(state).solved).toBe(false);
        expect(change(state,{type:"next"})).toBe(state);
        state=change(state,{type:"choose",value:expected});
        expect(scene(state).solved).toBe(true);
        expect(change(state,{type:"choose",value:view.choices[0]!})).toBe(state);
        state=change(state,{type:"next"});
      }
    }
    expect(state).toEqual(start);
  });
  it("ignores stale or invalid input, including an answer before picking",()=>{
    for(const id of [-1,3,.5,NaN]) expect(change(start,{type:"move",id})).toBe(start);
    expect(change(start,{type:"choose",value:3})).toBe(start);
    expect(change(start,{type:"next"})).toBe(start);
  });
});

describe("narration in Indonesian",()=>{
  it.each([
    ["3 + 2 = 5", "3 ditambah 2 sama dengan 5"],
    ["5 − 1 = 4", "5 dikurangi 1 sama dengan 4"],
    ["1 − 4 = −3", "1 dikurangi 4 sama dengan negatif 3"],
    ["3/4 = 0,75", "3 per 4 sama dengan 0 koma 7 5"],
    ["Rp30.000, diskon 25%.","30000 rupiah, diskon 25 persen."],
    ["…/4 = 0,25", "berapa per 4 sama dengan 0 koma 2 5"],
    ["12 cm² dan 9 cm³","12 sentimeter persegi dan 9 sentimeter kubik"],
    ["pukul 8.00","pukul 8"]
  ])("reads %s", (symbol,words)=> expect(spokenMath(symbol)).toBe(words));
});
