import {describe,expect,it} from "vitest";
import {lessons} from "../../src/learning/curriculum/catalog";
import {generateQuestion,parseAnswer} from "../../src/learning/curriculum/engine";
import {lessonStory,numeral} from "../../src/learning/curriculum/story";
import {numberOptions} from "../../src/learning/number-options";
import {games,generateChallenge,transition,constructionCorrect,validState,type Action,type Challenge} from "../../src/learning/cpa/engine";
import {nextMove,moveCue,gameStory} from "../../src/learning/cpa/coaching";
import {narrationText} from "../../src/lib/spoken-math";

function assertOptions(id:string,seed:number,answer:number){
  const options=numberOptions(answer,id,seed);
  expect(new Set(options).size).toBe(3);
  expect(options.map(n=>parseAnswer(numeral(n)))).toContain(answer);
  if(answer>=0)expect(Math.min(...options)).toBeGreaterThanOrEqual(0);
  if(answer<=10&&["menghitung","menjumlah","mengurangi","membandingkan"].includes(id)){
    expect(Math.max(...options)).toBeLessThanOrEqual(10);
  }
}

describe("illustrations to spoken quantities",()=>{
  it.each(lessons.map(l=>l.id))("ends with the quantity asked for in %s",id=>{
    for(let seed=0;seed<45;seed++){
      const q=generateQuestion(id,seed);
      const {cue,frames}=lessonStory(q);
      expect(cue.length).toBeGreaterThan(6);
      expect(frames.at(-1)?.value).toBe(numeral(q.expected));
      expect(frames.every(f=>!!narrationText(f.words)&&!/NaN|undefined/.test(f.value+f.words))).toBe(true);
      assertOptions(id,seed,q.expected);
    }
  });

  it.each(games.map(g=>g.id))("replays %s using legal moves without modifying the challenge",id=>{
    for(let seed=0;seed<9;seed++){
      const q=generateChallenge(id,seed),copy=structuredClone(q);
      const {story,states}=gameStory(q);
      expect(states.length).toBe(story.frames.length);
      expect(states[0]).toEqual(q.initial);
      expect(states.every(s=>validState(q,s))).toBe(true);
      expect(constructionCorrect(q,states.at(-1)!)).toBe(true);
      expect(story.frames.at(-1)?.value).toBe(numeral(q.expected));
      expect(story.frames.every(f=>!!narrationText(f.words)&&!/NaN|undefined/.test(f.value+f.words))).toBe(true);
      expect(copy).toEqual(q);
      assertOptions(id,seed,q.expected);
    }
  });
});

function actions(q:Challenge):Action[]{
  const moves:Action[]=[{type:"exchange",split:true},{type:"exchange",split:false}];
  q.initial.forEach((_,index)=>{
    moves.push({type:"change",index,delta:1},{type:"change",index,delta:-1});
    if(q.mode==="redistribute"||q.mode==="transfer")q.initial.forEach((_,to)=>{
      if(q.mode==="redistribute"||!index||!to)moves.push({type:"move",from:index,to});
    });
  });
  return moves;
}

describe("guidance after mistakes",()=>{
  it.each(games.map(g=>g.id))("can recover in %s even after extra, missing or misplaced objects",id=>{
    for(const seed of [0,4,8]){
      const q=generateChallenge(id,seed);
      const {states}=gameStory(q);
      for(const state of states)for(const action of actions(q)){
        let now=transition(q,state,action);
        if(now===state)continue;
        for(let i=0;i<50&&!constructionCorrect(q,now);i++){
          const hint=nextMove(q,now)!;
          expect(moveCue(q,hint)).not.toContain("undefined");
          const changed=transition(q,now,hint);
          expect(changed).not.toBe(now);
          now=changed;
        }
        expect(constructionCorrect(q,now)).toBe(true);
        expect(nextMove(q,now)).toBeUndefined();
      }
    }
  });
});
