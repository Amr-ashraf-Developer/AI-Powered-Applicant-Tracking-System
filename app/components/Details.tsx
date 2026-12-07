import { cn } from "~/lib/utils";
import { Accordion, AccordionContent, AccordionHeader, AccordionItem } from "./Accordion";

const ScoreBadge = ({ score }: { score: number }) => (
  <div className={cn("flex items-center gap-1 px-2 py-0.5 rounded-full", score > 69 ? "bg-badge-green" : score > 39 ? "bg-badge-yellow" : "bg-badge-red")}>
    <img src={score > 69 ? "/icons/check.svg" : "/icons/warning.svg"} alt="" className="size-4" />
    <span className="text-sm font-medium">{score}/100</span>
  </div>
);

const CategoryContent = ({ tips = [] }: { tips?: FeedbackTip[] }) => {
  if (!tips.length) return <p className="muted-text py-3">No detailed suggestions were returned for this section.</p>;
  return (
    <div className="flex flex-col gap-4 w-full">
      <div className="surface-subtle rounded-lg px-5 py-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        {tips.map((tip, index) => (
          <div className="flex items-start gap-2" key={`${tip.tip}-${index}`}>
            <img src={tip.type === "good" ? "/icons/check.svg" : "/icons/warning.svg"} alt="" className="size-5 mt-1" />
            <p className="text-base muted-text">{tip.tip}</p>
          </div>
        ))}
      </div>
      {tips.map((tip, index) => (
        <div key={`${tip.tip}-detail-${index}`} className={cn("flex flex-col gap-2 rounded-2xl p-4", tip.type === "good" ? "bg-green-50 border border-green-200 text-green-800 dark:bg-green-950/40 dark:border-green-900 dark:text-green-200" : "bg-yellow-50 border border-yellow-200 text-yellow-800 dark:bg-yellow-950/40 dark:border-yellow-900 dark:text-yellow-200")}>
          <div className="flex items-center gap-2">
            <img src={tip.type === "good" ? "/icons/check.svg" : "/icons/warning.svg"} alt="" className="size-5" />
            <p className="text-lg font-semibold">{tip.tip}</p>
          </div>
          {tip.explanation && <p>{tip.explanation}</p>}
        </div>
      ))}
    </div>
  );
};

const Details = ({ feedback }: { feedback: Feedback }) => {
  const categories = [
    ["tone-style", "Tone & Style", feedback.toneAndStyle],
    ["content", "Content", feedback.content],
    ["structure", "Structure", feedback.structure],
    ["skills", "Skills", feedback.skills],
  ] as const;
  return (
    <div className="flex flex-col gap-4 w-full">
      <Accordion>
        {categories.map(([id, title, category]) => (
          <AccordionItem id={id} key={id}>
            <AccordionHeader itemId={id}>
              <div className="flex flex-wrap gap-4 items-center py-2">
                <p className="text-xl font-semibold">{title}</p>
                <ScoreBadge score={category.score} />
              </div>
            </AccordionHeader>
            <AccordionContent itemId={id}><CategoryContent tips={category.tips} /></AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
};
export default Details;
