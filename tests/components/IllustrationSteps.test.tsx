import {cleanup,fireEvent,render,screen} from "@testing-library/preact";
import {afterEach,describe,expect,it} from "vitest";
import {generateQuestion} from "../../src/learning/curriculum/engine";
import PracticePicture from "../../src/components/learning/PracticePicture";
import {PlaceValueActivity} from "../../src/components/math/PlaceValue/PlaceValueActivity";
import VisualExample from "../../src/components/learning/VisualExample";

afterEach(cleanup);
const tap=(name:string)=>fireEvent.click(screen.getByRole("button",{name}));
function show(id:string,seed=17) {
  const q=generateQuestion(id,seed);
  const {container}=render(<PracticePicture question={q} early/>);
  return {q,all:(selector:string)=>Array.from(container.querySelectorAll(selector))};
}

describe("Steps in the illustrations",()=>{
  it("pairs apples without changing the two counts or losing marks",()=>{
    const {all,q}=show("membandingkan");
    tap("Benda 1, kelompok 1");
    tap("Pasangkan apel");
    expect(all(".apple-columns>div")).toHaveLength(q.model.values[0]!);
    expect(all(".paired .fruit-grid:last-child button")).toHaveLength(q.expected);
    expect(all(".mark-apple[aria-pressed=true]")).toHaveLength(1);
    tap("Ulangi gambar");
    expect(all(".mark-apple")).toHaveLength(q.model.values.reduce((x,y)=>x+y,0));
    expect(all(".mark-apple[aria-pressed=true]")).toHaveLength(1);
  });
  it("keeps the same proportion as each part is bisected",()=>{
    const {all}=show("pecahan-senilai");
    const [first,second]=all(".part-board .unit-strip");
    const n=first!.childElementCount,blue=first!.querySelectorAll(".ink-a").length;
    tap("Bagi dua tiap bagian");
    expect(second!.childElementCount).toBe(2*n);
    expect(second!.querySelectorAll(".ink-a")).toHaveLength(2*blue);
    tap("Ulangi gambar");
    expect(second!.childElementCount).toBe(n);
  });
  it("traces the four edges of a perimeter and fills rows only for area",()=>{
    let {all}=show("keliling");
    for(let i=1;i<=4;i++){
      tap("Telusuri satu sisi");
      expect(all(".measure-art path")).toHaveLength(i);
      expect(all(".measure-art rect[fill=white]")).not.toHaveLength(0);
    }
    tap("Ulangi gambar");
    expect(all(".measure-art path")).toHaveLength(0);
    cleanup();
    const area=show("luas");
    const [w,h]=area.q.model.values;
    for(let i=1;i<=h!;i++){
      tap("Isi satu baris");
      expect(area.all(".measure-art g text")).toHaveLength(i*w!);
    }
    expect(area.all(".measure-art g text").at(-1)).toHaveTextContent(String(area.q.expected));
  });
  it.each(["pembagian","faktor"])("preserves all objects during %s",id=>{
    const {all,q}=show(id);
    const total=q.model.values[0]!;
    for(let n=0;n<=total;n++){
      expect(all(".pebbles i")).toHaveLength(total);
      expect(all(".bank i")).toHaveLength(total-n);
      const sizes=all(".group-board .pebbles").map(row=>row.childElementCount);
      expect(Math.max(...sizes)-Math.min(...sizes)).toBeLessThanOrEqual(1);
      if(n<total)tap("Bagikan satu");
      else expect(sizes.every(v=>v===q.expected)).toBe(true);
    }
  });
  it("conserves units during exchanges across several additions and subtractions",()=>{
    for(const id of ["tambah-puluhan","kurang-puluhan"]){
      for(let seed=0;seed<8;seed++){
        const {all,q}=show(id,seed);
        expect(all("figure:first-child .blocks i")).toHaveLength(q.model.values[0]!);
        for(let j=0;j<2;j++){
          const action=all(".step-actions button")[0]!;
          if(action.textContent==="Ulangi gambar")break;
          fireEvent.click(action);
        }
        expect(all("figure:first-child .blocks i")).toHaveLength(q.expected);
        expect(all("figure:first-child .bundle")).toHaveLength(Math.floor(q.expected/10));
        cleanup();
      }
    }
  });
  it("separates building three tens from choosing the numeral",()=>{
    const {container}=render(<PlaceValueActivity/>);
    tap("Gabungkan puluhan");
    expect(container.querySelectorAll(".joined i")).toHaveLength(30);
    tap("Gabungkan satuan");
    expect(container.querySelectorAll(".joined i")).toHaveLength(37);
    expect(screen.queryByText(/= 37/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByLabelText("37"));tap("Cek jawaban");
    expect(screen.getByRole("status")).toHaveTextContent("menjadi 37");
    tap("Ulangi");
    expect(screen.queryByRole("radio")).not.toBeInTheDocument();
  });
  it("pairs equal areas of watermelon without supplying the missing numerator during practice",()=>{
    const {container}=render(<VisualExample exampleId="semangka-pecahan-senilai"/>);
    tap("Coba latihan");
    const slices=()=>Array.from(container.querySelectorAll(".example-whole"),s=>s.querySelectorAll("g").length);
    const [a,b]=slices();
    expect(b).toBe(a!*2);
    expect(container.querySelector(".fraction-panels section:last-child p")).toHaveTextContent("…/");
    tap("Satukan tiap dua bagian");
    expect(slices()).toEqual([a,a]);
    tap("Bagi lagi tiap bagian");
    expect(slices()).toEqual([a,b]);
  });
});

describe("Changes within themed examples",()=>{
  it("moves the actual marked card while balancing the three days",()=>{
    const {container}=render(<VisualExample exampleId="mangga-rata-rata"/>);
    const total=container.querySelectorAll(".example-unit").length;
    const last=container.querySelector(".example-group:last-child .example-unit:last-child")!;
    fireEvent.click(last);
    tap("Pindahkan satu gambar");
    expect(container.querySelector(".example-group:first-child .example-unit:last-child")).toHaveAttribute("aria-pressed","true");
    tap("Pindahkan satu gambar");
    const groups=container.querySelectorAll(".example-group");
    for(const group of groups)expect(group.querySelectorAll(".example-unit")).toHaveLength(total/3);
    tap("Ulangi gambar");
    expect(container.querySelectorAll(".example-unit")).toHaveLength(total);
  });
  it.each([["mobil",4],["motor",2],["stroberi",4]] as const)("shows the matching set size for %s", (theme,n)=>{
    const {container}=render(<VisualExample exampleId={theme+"-perbandingan"}/>);
    const targets=container.querySelectorAll(".example-group:last-child button.example-unit");
    fireEvent.click(targets[0]!);
    fireEvent.click(targets[1]!);
    expect(container.querySelectorAll(".ratio-check svg")).toHaveLength(2*n);
    fireEvent.click(targets[1]!);
    expect(container.querySelectorAll(".ratio-check svg")).toHaveLength(n);
  });
});
