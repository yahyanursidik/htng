import {render,cleanup} from "@testing-library/preact";
import {afterEach,describe,it,expect,vi} from "vitest";
import AnswerPicture from "../../src/components/learning/AnswerPicture";
import {gameScene,lessonScene} from "../../src/components/guide/reason-scene";
import ReasonDrawing from "../../src/components/guide/ReasonDrawing";
import {generateQuestion} from "../../src/learning/curriculum/engine";
import {generateChallenge} from "../../src/learning/cpa/engine";
import {readAloud,stopReading} from "../../src/lib/read-aloud";
import {guide,setGuide} from "../../src/lib/guide";

afterEach(()=>{cleanup();stopReading();setGuide(false);vi.unstubAllGlobals();});
describe("panduan suara",()=>{
  it.each(["menghitung","menjumlah","mengurangi","membandingkan","bangun","gabungkan","ambil"])(
    "has a separate diagram for every grade one reason in %s",id=>{
      const q=id==="gabungkan"||id==="ambil"?generateChallenge(id,17):generateQuestion(id,17);
      const scene="gameId" in q ? gameScene(q) : lessonScene(q);
      const {container}=render(<div>{q.reasons.map(reason=><ReasonDrawing scene={scene} key={reason} text={reason}/>)}</div>);
      const art=[...container.querySelectorAll("svg.reason-drawing")].map(svg=>svg.innerHTML);
      expect(new Set(art).size).toBe(3);
    });
  it.each(["menghitung","menjumlah","mengurangi","membandingkan","bangun"])(
    "matches the picture after success to the question in %s",id=>{
      const q=generateQuestion(id,17);
      const {container}=render(<AnswerPicture q={q}/>);
      const [a,b]=q.model.values;
      if(id==="bangun"){
        expect(container.querySelectorAll("svg text")).toHaveLength(q.expected);
        return;
      }
      expect(container.querySelectorAll(".solution-count b")).toHaveLength(q.expected);
      expect(container.querySelector(".last-count")?.textContent).toBe(String(q.expected));
      if(id==="mengurangi")expect(container.querySelectorAll(".solution-taken")).toHaveLength(b!);
      if(id==="membandingkan")expect(container.querySelectorAll(".solution-pair")).toHaveLength(a!);
    });
  it("does not revive a stale prompt when a previous clip ends late",()=>{
    let ended:()=>void=()=>{};
    const speak=vi.fn();
    vi.stubGlobal("speechSynthesis",{speak,getVoices:()=>[],cancel:vi.fn()});
    vi.stubGlobal("SpeechSynthesisUtterance",class {constructor(public text:string){}});
    vi.stubGlobal("Audio",class {
      onended=()=>{};
      play(){ended=this.onended;return Promise.resolve();}
      pause(){}
    });
    setGuide(true);
    const end=vi.fn();
    guide("Lama","mulai",end);
    readAloud("Baru");
    ended();
    expect(speak).toHaveBeenCalledTimes(1);
    expect(speak.mock.calls[0]![0].text).toBe("Baru");
    expect(end).toHaveBeenCalledExactlyOnceWith(false);
  });
  it("avoids reading Indonesian with a non-Indonesian voice",()=>{
    const speak=vi.fn(),done=vi.fn();
    vi.stubGlobal("speechSynthesis",{speak,getVoices:()=>[{lang:"en-US"}]});
    vi.stubGlobal("SpeechSynthesisUtterance",class {});
    readAloud("Tiga",done);
    expect(speak).not.toHaveBeenCalled();
    expect(done).toHaveBeenCalledWith(false);
  });
});
