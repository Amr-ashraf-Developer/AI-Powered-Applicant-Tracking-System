import ScoreGauge from "~/components/ScoreGauge";
import ScoreBadge from "~/components/ScoreBadge";

const Category = ({ title, score }: { title: string; score: number }) => {
  const textColor = score > 70 ? "text-green-600" : score > 49 ? "text-yellow-600" : "text-red-600";
  return (
    <div className="resume-summary">
      <div className="category">
        <div className="flex flex-row flex-wrap gap-2 items-center">
          <p className="text-xl font-medium">{title}</p>
          <ScoreBadge score={score} />
        </div>
        <p className="text-xl"><span className={textColor}>{score}</span>/100</p>
      </div>
    </div>
  );
};

const Summary = ({ feedback }: { feedback: Feedback }) => (
  <div className="surface-card rounded-2xl shadow-md w-full p-2">
    <div className="flex flex-row items-center p-4 gap-8">
      <ScoreGauge score={feedback.overallScore} />
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-bold">Your Resume Score</h2>
        <p className="text-sm muted-text">This score is calculated based on the variables listed below.</p>
      </div>
    </div>
    <Category title="Tone & Style" score={feedback.toneAndStyle.score} />
    <Category title="Content" score={feedback.content.score} />
    <Category title="Structure" score={feedback.structure.score} />
    <Category title="Skills" score={feedback.skills.score} />
  </div>
);
export default Summary;
