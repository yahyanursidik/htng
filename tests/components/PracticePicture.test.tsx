import {render,screen,fireEvent,cleanup} from "@testing-library/preact";
import {afterEach,describe,it,expect,vi} from "vitest";
import PracticePicture from "../../src/components/learning/PracticePicture";
import {generateQuestion} from "../../src/learning/curriculum/engine";
import {readAloud,stopReading} from "../../src/lib/read-aloud";

afterEach(()=>{cleanup();stopReading();vi.unstubAllGlobals();});
function draw(id:string,early=false){
  const question=generateQuestion(id,17);
  const {container}=render(<PracticePicture question={question} early={early}/>);
  return {question,container};
}

describe("mathematical pictures",()=>{
  it("excludes taken apples and preserves the difference between two groups",()=>{
    const {question}=draw("mengurangi",true);
    expect(screen.getAllByRole("button",{name:/Benda/})).toHaveLength(question.expected);
    expect(screen.getAllByRole("img")).toHaveLength(question.model.values[1]!);
    cleanup();
    draw("membandingkan",true);
    const first=screen.getByRole("button",{name:"Benda 1, kelompok 1"});
    const second=screen.getByRole("button",{name:"Benda 1, kelompok 2"});
    fireEvent.click(first);fireEvent.click(second);
    expect(first).toHaveTextContent("1");
    expect(second).toHaveTextContent("1");
  });

  it("steps through the stated hours and stops at the end",()=>{
    const {question}=draw("waktu");
    const [start,end]=question.model.values;
    const forward=screen.getByRole("button",{name:"Maju 1 jam"});
    for(let i=0;i<question.expected;i++)fireEvent.click(forward);
    expect(forward).toBeDisabled();
    expect(screen.getByRole("status")).toHaveTextContent("Pukul "+end+".00");
    fireEvent.click(screen.getByRole("button",{name:"Ulangi"}));
    expect(screen.getByRole("status")).toHaveTextContent("Pukul "+start+".00");
  });

  it("adds and removes exactly one complete layer",()=>{
    const {question,container}=draw("volume");
    const [a,b,h]=question.model.values;
    const add=screen.getByRole("button",{name:"Tambah lapisan"});
    const remove=screen.getByRole("button",{name:"Ambil lapisan"});
    expect(remove).toBeDisabled();
    expect(container.querySelectorAll(".cube")).toHaveLength(a!*b!);
    for(let i=1;i<h!;i++) fireEvent.click(add);
    expect(add).toBeDisabled();
    expect(container.querySelectorAll(".cube")).toHaveLength(question.expected);
    fireEvent.click(remove);
    expect(container.querySelectorAll(".cube")).toHaveLength(question.expected-a!*b!);
  });

  it("lets the student sort, correct and clear the cards before naming the median",()=>{
    const {question,container}=draw("median");
    const cards=Array.from(container.querySelectorAll<HTMLButtonElement>(".data-cards button"));
    cards.forEach(b=>fireEvent.click(b));
    expect(screen.getByRole("status")).toHaveTextContent("Coba ubah urutannya");
    expect(container.querySelector(".middle")).toBeNull();
    fireEvent.click(screen.getByRole("button",{name:"Ulangi"}));
    cards.sort((x,y)=>Number(x.textContent)-Number(y.textContent)).forEach(b=>fireEvent.click(b));
    expect(container.querySelector(".middle")).toHaveTextContent(String(question.expected));
    fireEvent.click(cards[2]!);
    expect(container.querySelector(".middle")).toBeNull();
  });
});

describe("optional voice",()=>{
  it("prefers local Indonesian, stops the previous utterance, and reports an error only for the active one",()=>{
    vi.stubGlobal("SpeechSynthesisUtterance",class {constructor(public text:string){}});
    const local={lang:"id-ID",localService:true};
    const cancel=vi.fn();
    const speak=vi.fn();
    vi.stubGlobal("speechSynthesis",{getVoices:()=>[{lang:"id-ID",localService:false},local],speak,cancel});
    const first=vi.fn(),second=vi.fn();
    readAloud("3 + 2",first);
    const initial=speak.mock.calls[0]![0];
    expect(initial).toMatchObject({text:"3 ditambah 2",voice:local,lang:"id-ID"});
    readAloud("5 − 1",second);
    expect(cancel).toHaveBeenCalledOnce();
    initial.onerror();
    expect(first).toHaveBeenCalledExactlyOnceWith(true);
    expect(second).not.toHaveBeenCalled();
    speak.mock.calls[1]![0].onerror();
    expect(second).toHaveBeenCalledExactlyOnceWith(false);
  });
});
