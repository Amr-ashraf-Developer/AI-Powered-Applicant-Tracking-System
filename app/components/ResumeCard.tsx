import { Link } from "react-router";
import ScoreCircle from "~/components/ScoreCircle";
import { useEffect, useRef, useState } from "react";
import { usePuterStore } from "~/lib/puter";
import { normalizeFeedback } from "~/lib/utils";
import { readPuterFile, revokeObjectUrl } from "~/lib/puterFile";

const LOCAL_PREVIEWS = [
  "/images/resume_01.png",
  "/images/resume_02.png",
  "/images/resume_03.png",
];

type Props = { resume: Resume };

const ResumeCard = ({ resume: { id, companyName, jobTitle, feedback, imagePath } }: Props) => {
  const { fs } = usePuterStore();
  const [resumeUrl, setResumeUrl] = useState("");
  const [isNearViewport, setIsNearViewport] = useState(false);
  const cardRef = useRef<HTMLAnchorElement | null>(null);
  const normalizedFeedback = normalizeFeedback(feedback);
  const previewIndex = Array.from(id ?? "").reduce((sum, char) => sum + char.charCodeAt(0), 0) % LOCAL_PREVIEWS.length;
  const fallbackPreview = LOCAL_PREVIEWS[previewIndex];

  // Don't request every preview as soon as the home page mounts.
  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    if (!("IntersectionObserver" in window)) {
      setIsNearViewport(true);
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsNearViewport(true);
        observer.disconnect();
      }
    }, { rootMargin: "200px 0px" });

    observer.observe(card);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let active = true;
    let objectUrl = "";

    if (!isNearViewport || !imagePath) return;

    readPuterFile(imagePath, fs.read).then((blob) => {
      if (!blob || !active) return;
      objectUrl = URL.createObjectURL(blob);
      setResumeUrl(objectUrl);
    });

    return () => {
      active = false;
      revokeObjectUrl(objectUrl);
    };
  }, [imagePath, fs.read, isNearViewport]);

  return (
    <Link ref={cardRef} to={`/resume/${id}`} className="resume-card animate-in fade-in duration-1000">
      <div className="resume-card-header">
        <div className="flex flex-col gap-2 min-w-0">
          {companyName && <h2 className="font-bold break-words">{companyName}</h2>}
          {jobTitle && <h3 className="text-lg break-words muted-text">{jobTitle}</h3>}
          {!companyName && !jobTitle && <h2 className="!text-black font-bold">Resume</h2>}
        </div>
        <div className="flex-shrink-0">
          <ScoreCircle score={normalizedFeedback.overallScore} />
        </div>
      </div>
      <div className="gradient-border animate-in fade-in duration-700 flex-1 min-h-0">
        <img
          src={resumeUrl || fallbackPreview}
          alt={`${companyName || "Resume"} preview`}
          loading="lazy"
          decoding="async"
          onError={(event) => {
            const image = event.currentTarget;
            if (!image.src.endsWith("/images/pdf.png")) image.src = "/images/pdf.png";
          }}
          className="w-full h-[350px] max-sm:h-[200px] object-contain object-top rounded-xl"
        />
      </div>
    </Link>
  );
};

export default ResumeCard;
