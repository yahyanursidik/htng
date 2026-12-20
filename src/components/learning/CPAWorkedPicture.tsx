import type {Question} from "../../learning/curriculum/engine";
import PracticePicture from "./PracticePicture";

// The example has its own seed and interaction state, separate from the answer form.
export default function CPAWorkedPicture({question}:{question:Question}) {
  return <div class="worked-board">
    <PracticePicture question={question} early={true}/>
  </div>;
}
