import {Link, useNavigate, useParams} from "react-router";
import {useEffect, useState} from "react";
import {usePuterStore} from "~/lib/puter";
import Summary from "~/components/Summary";
import ATS from "~/components/ATS";
import Details from "~/components/Details";
import { normalizeFeedback } from "~/lib/utils";
import ThemeToggle from "~/components/ThemeToggle";

export const meta = () => ([
    { title: 'Resumind | Review ' },
    { name: 'description', content: 'Detailed overview of your resume' },
])

const Resume = () => {
    const { auth, isLoading, fs, kv } = usePuterStore();
    const { id } = useParams();
    const [imageUrl, setImageUrl] = useState('');
    const [resumeUrl, setResumeUrl] = useState('');
    const [feedback, setFeedback] = useState<Feedback | null>(null);
    const [loadError, setLoadError] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        if (!isLoading && !auth.isAuthenticated) navigate(`/auth?next=/resume/${id}`, { replace: true });
    }, [isLoading, auth.isAuthenticated, navigate, id])

    useEffect(() => {
        if (isLoading || !auth.isAuthenticated || !id) return;
        setLoadError("");
        setFeedback(null);
        let active = true;
        let createdPdfUrl = "";
        let createdImageUrl = "";
        const loadResume = async () => {
          try {
            const resume = await kv.get(`resume:${id}`);

            if (!resume) { setLoadError("Resume not found."); return; }

            const data = JSON.parse(resume);

            const resumeBlob = await fs.read(data.resumePath);
            if (!resumeBlob) { setLoadError("Could not load the original PDF."); return; }

            const pdfBlob = new Blob([resumeBlob], { type: 'application/pdf' });
            const resumeUrl = URL.createObjectURL(pdfBlob);
            createdPdfUrl = resumeUrl;
            if (!active) { URL.revokeObjectURL(resumeUrl); return; }
            setResumeUrl(resumeUrl);

            const imageBlob = await fs.read(data.imagePath);
            if (!imageBlob) { setLoadError("Could not load the resume preview."); return; }
            const imageUrl = URL.createObjectURL(imageBlob);
            createdImageUrl = imageUrl;
            if (!active) { URL.revokeObjectURL(imageUrl); return; }
            setImageUrl(imageUrl);
            setFeedback(normalizeFeedback(data.feedback));
          } catch (error) {
            console.error("Failed to load resume:", error);
            if (active) setLoadError(error instanceof Error ? error.message : "Failed to load resume.");
          }
        };
        loadResume();
        return () => {
          active = false;
          if (createdPdfUrl) URL.revokeObjectURL(createdPdfUrl);
          if (createdImageUrl) URL.revokeObjectURL(createdImageUrl);
        };
    }, [id, isLoading, auth.isAuthenticated, kv, fs]);

    return (
        <main className="!pt-0">
            <nav className="resume-nav">
                <Link to="/" className="back-button">
                    <img src="/icons/back.svg" alt="logo" className="w-2.5 h-2.5" />
                    <span className="text-gray-800 text-sm font-semibold">Back to Homepage</span>
                </Link>
                <ThemeToggle />
            </nav>
            <div className="flex flex-row w-full max-lg:flex-col-reverse">
                <section className="feedback-section bg-[url('/images/bg-small.svg')] bg-cover min-h-screen sticky top-0 items-center justify-center">
                    {imageUrl && resumeUrl && (
                        <div className="animate-in fade-in duration-1000 gradient-border max-sm:m-0 h-[90%] max-wxl:h-fit w-fit">
                            <a href={resumeUrl} target="_blank" rel="noopener noreferrer">
                                <img
                                    src={imageUrl}
                                    className="w-full h-full object-contain rounded-2xl"
                                    title="resume"
                                />
                            </a>
                        </div>
                    )}
                </section>
                <section className="feedback-section">
                    <h2 className="text-4xl font-bold">Resume Review</h2>
                    {loadError ? <p className="text-red-600">{loadError}</p> : feedback ? (
                        <div className="flex flex-col gap-8 animate-in fade-in duration-1000">
                            <Summary feedback={feedback} />
                            <ATS score={feedback.ATS.score} suggestions={feedback.ATS.tips} />
                            <Details feedback={feedback} />
                        </div>
                    ) : (
                        <img src="/images/resume-scan-2.gif" className="w-full" />
                    )}
                </section>
            </div>
        </main>
    )
}
export default Resume
