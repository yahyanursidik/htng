import type { Question } from "./curriculum/engine";
import { inquirySet, type InquirySet, type Needed } from "./missing-story";

// Rotate what is needed, not just the numbers. An initial count in the
// previous round might be supplied here, while a later change is absent.
// Keep an unquantified bystander even in the fully answerable story.
export function independentInquirySet(source: Question, previous: InquirySet): InquirySet {
  const next = inquirySet(source, previous);
  const masks: Needed[][] = [["opening"], ["change"], ["opening", "change"]];
  const offset = 1 + ((next.seed >>> 12) % 2);
  const priorPattern = new Map(
    previous.stories
      .filter((s) => s.missing.length)
      .map((s) => [s.q.lessonId, masks.findIndex((m) => m.join() === s.missing.join())]),
  );
  // With one absent quantity, the story can be complete or need one
  // question. With two absent quantities, it can need one or two.
  const omitExtraFor = (next.seed >>> 6) % 2 ? "opening" : "change";
  const stories = next.stories.map((story) => {
    const id = story.q.lessonId;
    const pattern = priorPattern.get(id)!;
    const missing = story.missing.length ? masks[(pattern + offset) % 3]! : [];
    return {
      ...story,
      missing,
      unmarked: true,
      sealedOther: !missing.length || (missing.length === 1 && missing[0] === omitExtraFor),
    };
  });
  // Introduce the picture key before a situation needing two requests.
  // Reversing preserves the spacing between the two stories on the same topic.
  if (
    stories[0]!.missing.length === 2 ||
    (stories.at(-1)!.missing.length !== 2 && stories[0]!.q.lessonId === previous.stories[0]!.q.lessonId)
  )
    stories.reverse();
  return { ...next, stories };
}
