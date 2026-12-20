import {useGuide} from "./GuideButton";
import { useEffect, useRef, useState } from "preact/hooks";
import { readAloud } from "../../lib/read-aloud";
import Icon from "./Icon";
import "../../styles/listen.css";

export default function Listen({text, label="Dengarkan", compact=false, guidedOnly=false, privateMath=false, accessibleLabel}: {
  text: string; label?: string; compact?: boolean; guidedOnly?:boolean; privateMath?:boolean; accessibleLabel?:string;
}) {
  const enabled=useGuide();
  const [state,setState] = useState<"ready"|"reading"|"unavailable">("ready");
  const stop = useRef<(() => void) | undefined>(undefined);
  useEffect(() => {
    setState("ready");
    return () => stop.current?.();
  },[text]);
  const reading = state === "reading";
  const caption = reading ? "Hentikan suara" : label;
  function play() {
    if (reading) return stop.current?.();
    setState("reading");
    stop.current = readAloud(text, ok => setState(ok ? "ready" : "unavailable"),undefined,undefined,privateMath);
  }
  if(guidedOnly&&!enabled)return null;
  return <div class={compact?"listen listen-small":"listen"}>
    <button type="button" class="listen-action" aria-label={reading?caption:accessibleLabel??label} title={caption} onClick={play}>
      <Icon name={reading?"stop":"sound"} size={21}/>{!compact && caption}
    </button>
    {state==="unavailable" && <small role="alert">Suara belum tersedia. Minta bantuan pendamping.</small>}
  </div>;
}
