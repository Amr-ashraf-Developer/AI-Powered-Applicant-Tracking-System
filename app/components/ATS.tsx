interface ATSProps { score: number; suggestions?: FeedbackTip[] }
const ATS = ({ score, suggestions = [] }: ATSProps) => {
  const tone = score > 69 ? "green" : score > 49 ? "yellow" : "red";
  const icon = tone === "green" ? "/icons/ats-good.svg" : tone === "yellow" ? "/icons/ats-warning.svg" : "/icons/ats-bad.svg";
  const subtitle = tone === "green" ? "Great Job!" : tone === "yellow" ? "Good Start" : "Needs Improvement";
  return (
    <div className="surface-card rounded-2xl shadow-md w-full p-6">
      <div className="flex items-center gap-4 mb-6">
        <img src={icon} alt="" className="w-12 h-12" />
        <h2 className="text-2xl font-bold">ATS Score - {score}/100</h2>
      </div>
      <h3 className="text-xl font-semibold mb-2">{subtitle}</h3>
      <p className="muted-text mb-4">This score represents how well your resume is likely to perform in Applicant Tracking Systems used by employers.</p>
      <div className="space-y-3">
        {suggestions.map((suggestion, index) => (
          <div key={`${suggestion.tip}-${index}`} className="flex items-start gap-3">
            <img src={suggestion.type === "good" ? "/icons/check.svg" : "/icons/warning.svg"} alt="" className="w-5 h-5 mt-1" />
            <p className={suggestion.type === "good" ? "text-green-700 dark:text-green-300" : "text-amber-700 dark:text-amber-300"}>{suggestion.tip}</p>
          </div>
        ))}
        {!suggestions.length && <p className="muted-text">No ATS suggestions were provided.</p>}
      </div>
      <p className="muted-text italic mt-6">Keep refining your resume to improve your chances of getting past ATS filters and into the hands of recruiters.</p>
    </div>
  );
};
export default ATS;
