export type ResumeBreakdown = { label: string; score: number; max: number; detail: string };
export type ResumeAnalysis = { score: number; breakdown: ResumeBreakdown[]; strengths: string[]; improvements: string[]; keywordMatches: string[]; missingKeywords: string[]; wordCount: number; };
export const roleKeywords: Record<string, string[]> = {
  "Senior Product Designer": ["product design", "ux", "ui", "figma", "user research", "design systems", "prototyping", "accessibility"],
  "Frontend Engineer": ["react", "typescript", "javascript", "css", "html", "performance", "accessibility", "testing"],
  "People Operations Lead": ["people operations", "hris", "employee experience", "onboarding", "people analytics", "compliance", "benefits"],
  "Product Marketing Manager": ["positioning", "product marketing", "go-to-market", "launch strategy", "customer research", "messaging", "b2b"],
};
const sectionNames = ["summary", "experience", "education", "skills", "projects", "certifications"];
const actionVerbs = ["built", "led", "launched", "improved", "designed", "created", "increased", "reduced", "delivered", "managed", "developed", "implemented", "grew", "organized", "analyzed", "streamlined"];
const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const containsTerm = (text: string, term: string) => new RegExp(`(?:^|[^a-z0-9])${escapeRegExp(term.toLowerCase())}(?:$|[^a-z0-9])`, "i").test(text);

export function analyzeResume(text: string, role: string): ResumeAnalysis {
  const normalized = text.replace(/\s+/g, " ").trim();
  const lower = normalized.toLowerCase();
  const words = normalized.match(/[\p{L}\p{N}+#./'-]+/gu) ?? [];
  const wordCount = words.length;
  const foundSections = sectionNames.filter(s => new RegExp(`\\b${s}\\b`, "i").test(normalized));
  const hasEmail = /[\w.+-]+@[\w.-]+\.[a-z]{2,}/i.test(normalized);
  const hasPhone = /(?:\+?\d[\s().-]?){8,15}/.test(normalized);
  const metrics = (normalized.match(/\b\d+(?:\.\d+)?\s*(?:%|percent|k\+?|m\+?|x|users|customers|teams|projects|hours|days)\b/gi) ?? []).length;
  const verbs = actionVerbs.filter(v => containsTerm(lower, v));
  const target = roleKeywords[role] ?? [];
  const keywordMatches = target.filter(k => containsTerm(lower, k));
  const missingKeywords = target.filter(k => !containsTerm(lower, k));
  const structure = Math.min(25, (hasEmail ? 7 : 0) + (hasPhone ? 3 : 0) + Math.min(foundSections.length, 5) * 3);
  const keywordScore = target.length ? Math.round((keywordMatches.length / target.length) * 25) : 13;
  const impact = Math.min(25, Math.min(metrics, 5) * 3 + Math.min(verbs.length, 5) * 2);
  const readability = wordCount >= 250 && wordCount <= 1100 ? 15 : wordCount >= 140 && wordCount < 250 || wordCount > 1100 && wordCount <= 1600 ? 10 : wordCount > 0 ? 5 : 0;
  const skillsScore = foundSections.includes("skills") ? 10 : /(skills|proficien(?:t|cy)|technologies|tools)\s*[:\n]/i.test(text) ? 8 : 2;
  const breakdown: ResumeBreakdown[] = [
    { label: "Contact & structure", score: structure, max: 25, detail: `${(hasEmail ? 1 : 0) + (hasPhone ? 1 : 0)} contact details and ${foundSections.length} recognizable sections` },
    { label: "Role keyword coverage", score: keywordScore, max: 25, detail: `${keywordMatches.length} of ${target.length} role-related terms found` },
    { label: "Impact & specificity", score: impact, max: 25, detail: `${metrics} measurable details and ${verbs.length} action verbs found` },
    { label: "Length & readability", score: readability, max: 15, detail: `${wordCount} words; a common target is around 250–1,100` },
    { label: "Skills section", score: skillsScore, max: 10, detail: foundSections.includes("skills") ? "A skills section was detected" : "A clearly labeled skills section was not detected" },
  ];
  const total = breakdown.reduce((a, b) => a + b.score, 0);
  const strengths: string[] = [];
  if (hasEmail) strengths.push("Contact email detected");
  if (foundSections.includes("experience")) strengths.push("Work experience section detected");
  if (keywordMatches.length) strengths.push(`${keywordMatches.length} relevant role terms detected`);
  if (metrics) strengths.push(`${metrics} measurable result${metrics === 1 ? "" : "s"} detected`);
  if (!strengths.length) strengths.push("Your file opened and its text could be reviewed");
  const improvements: string[] = [];
  if (!hasEmail) improvements.push("Add a professional email address near your name so contact details are easy to find.");
  if (!foundSections.includes("summary") && wordCount > 0) improvements.push("Add a short, truthful profile summary tailored to the role you want.");
  if (!foundSections.includes("experience")) improvements.push("Use a clearly labeled Work Experience section with role, employer, and dates.");
  if (missingKeywords.length) improvements.push(`If accurate, work these role terms into relevant experience or skills: ${missingKeywords.slice(0, 4).join(", ")}. Never add skills you do not have.`);
  if (metrics < 2 && wordCount > 0) improvements.push("Where you can verify the numbers, quantify outcomes (for example, time saved, users supported, or conversion improved).");
  if (!foundSections.includes("education")) improvements.push("Add an Education section if it is relevant to the roles you are targeting.");
  if (wordCount < 180 && wordCount > 0) improvements.push("The extracted resume is quite short; consider adding relevant projects and specific responsibilities.");
  if (wordCount > 1300) improvements.push("Consider trimming older or less relevant details so the most relevant experience is easier to scan.");
  if (!improvements.length) improvements.push("Review each suggested keyword and metric for accuracy, then tailor examples to the role description.");
  return { score: total, breakdown, strengths, improvements: improvements.slice(0, 5), keywordMatches, missingKeywords, wordCount };
}
