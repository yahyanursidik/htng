import {describe,it,expect} from "vitest";
import {address,fact,families,inverse,keys,narrative,operations,practice,rowNumbers,selection,tableForLesson} from "../../src/learning/tables/engine";
import {counts,invitation,caption,meaning,retry} from "../../src/learning/tables/teaching";
import {layout} from "../../src/components/tables/AppleModel";
import {games} from "../../src/learning/cpa/engine";
import {getLesson} from "../../src/learning/curriculum/catalog";

const facts=keys.flatMap(op=>families(op,10).flatMap(b=>rowNumbers(10).map(row=>fact(op,b,row))));

describe("tabel hitung",()=>{
  it("builds all 473 equations with whole answers and exact inverses",()=>{
    expect(new Set(facts.map(item=>item.equation)).size).toBe(473);
    for(const item of facts){
      const {op,a,b,answer,row}=item;
      expect(answer).toBe({tambah:a+b,kurang:a-b,kali:a*b,bagi:a/b}[op]);
      expect(Number.isInteger(answer)&&answer>=0&&answer<=100).toBe(true);
      const other=inverse(item);
      if(op==="kali"&&b===0)expect(other).toBeNull();
      else{
        expect(other).toMatchObject({a:answer,answer:a,b});
        expect(inverse(other!)).toEqual(item);
      }
      expect(selection(op,new URL(address(item,10),"http://localhost").search)).toEqual({b,row,limit:10});
    }
  });
  it("prevents division by zero and out-of-range parameters",()=>{
    expect(()=>fact("bagi",0,1)).toThrow(RangeError);
    for(const n of [-1,.2,Infinity,NaN,11]){
      expect(()=>fact("kali",n,4)).toThrow(RangeError);
      expect(()=>fact("tambah",4,n)).toThrow(RangeError);
    }
    expect(selection("bagi","?angka=0&baris=-1&hingga=20")).toEqual({b:3,row:4,limit:5});
    expect(selection("tambah","?angka=10&baris=0")).toEqual({b:10,row:0,limit:10});
    expect(narrative(fact("kali",3,4),true)).toBe("3, 6, 9, 12. Semuanya 12 apel.");
  });
  it("conserves the number of apples and distinguishes removed items from the remaining ones",()=>{
    for(const item of facts){
      const {op,a,b,answer}=item;
      for(const shown of [false,true]){
        const {fruit,trays}=layout(item,shown);
        expect(fruit).toHaveLength(op==="kurang"||op==="bagi"?a:answer);
        expect(fruit.filter(f=>f.removed)).toHaveLength(op==="kurang"&&shown?b:0);
        expect(fruit.filter(f=>f.gold)).toHaveLength(op==="tambah"?b:0);
        expect(fruit.every(({x,y,size})=>size>0&&x-size/2>=0&&x+size/2<=480&&y-size/2>=0&&y+size/2<=214)).toBe(true);
        expect(new Set(fruit.map(({x,y})=>[x,y].join(","))).size).toBe(fruit.length);
        const counts=trays.map((_,index)=>fruit.filter(f=>f.index===index).length);
        expect(counts).toEqual(trays.map(tray=>tray.count));
        if(op==="bagi"&&shown)expect(counts).toEqual(Array(b).fill(answer));
        if(op==="kali")expect(counts).toEqual(Array(a).fill(b));
      }
    }
  });
  it("offers five different questions with three unique choices, including zero and 100",()=>{
    for(const op of keys)for(const limit of [5,10] as const)for(const b of families(op,limit)){
      const quiz=practice(op,b,limit);
      expect(quiz).toHaveLength(5);
      expect([1,2]).toContain(quiz[0]!.item.row);
      expect(new Set(quiz.map(q=>q.item.expression)).size).toBe(5);
      for(const {choices,item} of quiz){
        expect(choices).toHaveLength(3);
        expect(new Set(choices).size).toBe(3);
        expect(choices).toContain(item.answer);
        expect(choices.every(n=>n>=0&&n<=100)).toBe(true);
        expect(item.row).toBeLessThanOrEqual(limit);
        expect(item.b).toBe(b);
      }
    }
  });
  it("groups the running total, the amount left and the share per plate correctly",()=>{
    expect(counts(fact("tambah",2,3))).toEqual([3,4,5]);
    expect(counts(fact("kurang",2,3))).toEqual([5,4,3]);
    expect(counts(fact("kali",3,4))).toEqual([3,6,9,12]);
    expect(counts(fact("bagi",3,4))).toEqual([1,2,3,4]);
    expect(caption(fact("kali",3,4),3)).toBe("3 + 3 + 3 = 9");
    expect(counts(fact("kali",0,9))).toEqual([0]);
    expect(counts(fact("bagi",8,0))).toEqual([0]);
    expect(meaning(fact("bagi",1,4))).not.toContain("Piring lain");
  });
  it("keeps all apples visible and each step consistent with the number spoken",()=>{
    for(const item of facts){
      const {op,a,b,answer}=item;
      const trail=counts(item);
      expect(trail.at(-1)).toBe(answer);
      for(let step=0;step<=trail.length;step++){
        const {trays,fruit,dealing}=layout(item,step===trail.length,step);
        const byPlate=trays.map((_,index)=>fruit.filter(f=>f.index===index).length);
        expect(byPlate).toEqual(trays.map(tray=>tray.count));
        expect(fruit.length).toBe(op==="kurang"||op==="bagi"?a:answer);
        expect(new Set(fruit.map(f=>f.x+","+f.y)).size).toBe(fruit.length);
        expect(fruit.every(({x,y,size})=>size>0&&x-size/2>=0&&x+size/2<=480&&y-size/2>=0&&y+size/2<=(dealing?320:214))).toBe(true);
        if(!step)continue;
        const value=trail[step-1]!;
        if(op==="tambah")expect(byPlate[0]).toBe(value);
        if(op==="kurang")expect(fruit.filter(f=>!f.removed).length).toBe(value);
        if(op==="kali")expect(fruit.filter(f=>f.index<step).length).toBe(value);
        if(op==="bagi")expect(byPlate).toEqual([a-b*value,...Array(b).fill(value)]);
      }
    }
  });
  it("invites action before revealing a result and addresses common counting mistakes",()=>{
    for(const item of facts){
      expect(invitation(item)).toContain("Ketuk gambar");
      expect(invitation(item)).not.toContain("=");
      expect(invitation(item)).not.toContain("pembagi");
    }
    expect(retry(fact("kurang",2,3),2)).toContain("dicoret");
    expect(retry(fact("kali",3,4),3)).toContain("semua piring");
    expect(retry(fact("bagi",3,4),12)).toContain("satu piring");
    expect(retry(fact("tambah",2,3),4)).toContain("kurang");
    expect(retry(fact("tambah",2,3),6)).toContain("Terlalu banyak");
    expect(retry(fact("kurang",2,0),2)).toContain("kosong");
  });
  it("links each table to its lesson and matching game",()=>{
    for(const op of keys){
      const target=operations[op];
      expect(tableForLesson(getLesson(target.lesson).id)).toEqual(target);
      expect(games.find(g=>g.id===target.game)?.lessonId).toBe(target.lesson);
    }
    expect(tableForLesson("panjang")).toBeUndefined();
  });
});
