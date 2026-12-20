import type {Fact} from "../../learning/tables/engine";
import {counts} from "../../learning/tables/teaching";
import {usePlayback} from "../guide/usePlayback";

export function useCounting(item:Fact,conclusion:string){
  const path=counts(item);
  return {...usePlayback(path.map(String),conclusion),path};
}
export type Counting=ReturnType<typeof useCounting>;
