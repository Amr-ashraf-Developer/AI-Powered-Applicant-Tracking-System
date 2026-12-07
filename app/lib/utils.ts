import {type ClassValue, clsx} from "clsx";
import {twMerge} from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];

  // Determine the appropriate unit by calculating the log
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  // Format with 2 decimal places and round
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export const generateUUID = () => crypto.randomUUID();


/** Normalize feedback from legacy camelCase and newer snake_case AI responses. */
export function normalizeFeedback(raw: unknown): Feedback {
  const source = (raw && typeof raw === "object" ? raw : {}) as Record<string, any>;
  const sections = source.sections && typeof source.sections === "object" ? source.sections : {};
  const pick = (...values: any[]) => values.find((value) => value !== undefined && value !== null);
  const number = (value: any, fallback = 0) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? Math.max(0, Math.min(100, parsed)) : fallback;
  };
  const category = (camel: string, snake: string, sectionNames: string[], fallbackScore = 0): FeedbackCategory => {
    const item = pick(source[camel], source[snake], ...sectionNames.map((name) => sections[name]), {}) as Record<string, any>;
    const tips = pick(item.tips, item.suggestions, item.feedback, []);
    const score = pick(item.score, source[`${snake}_score`], source[`${camel}Score`]);
    return {
      score: number(score, fallbackScore),
      tips: Array.isArray(tips) ? tips.filter((tip: any) => tip && typeof tip === "object").map((tip: any) => ({
        type: tip.type === "good" || tip.status === "good" ? "good" : "improve",
        tip: String(tip.tip ?? tip.title ?? tip.label ?? "Suggestion"),
        explanation: String(tip.explanation ?? tip.description ?? tip.detail ?? ""),
      })) : [],
    };
  };

  const toneSection = pick(sections.professional_summary, sections.tone_and_style, sections.toneAndStyle);
  return {
    overallScore: number(pick(source.overallScore, source.overall_score, source.score)),
    ATS: category("ATS", "ats", ["ats", "ats_compatibility"], number(pick(source.ats_compatibility_score, source.ATS?.score, source.ats?.score))),
    toneAndStyle: category("toneAndStyle", "tone_and_style", ["professional_summary", "tone_and_style", "toneAndStyle"], number(toneSection?.score)),
    content: category("content", "content", ["content"], number(pick(source.content_score, sections.content?.score))),
    structure: category("structure", "structure", ["structure", "format"], number(pick(source.format_score, source.structure_score, sections.structure?.score, sections.format?.score))),
    skills: category("skills", "skills", ["skills"], number(pick(source.skills_score, source.ats_compatibility_score, sections.skills?.score))),
  };
}

export function parseAIJson(content: unknown): unknown {
  const text = typeof content === "string" ? content : "";
  const cleaned = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start < 0 || end < start) throw new Error("AI response did not contain a valid JSON object.");
  return JSON.parse(cleaned.slice(start, end + 1));
}
