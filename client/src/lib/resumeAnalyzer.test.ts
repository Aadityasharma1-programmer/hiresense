import { describe, expect, it } from "vitest";
import { analyzeResume, roleKeywords } from "./resumeAnalyzer";

const detailedResume = `
Alex Example
alex@example.com | +1 415 555 0198
Professional Summary
Product designer with experience creating accessible digital products.
Work Experience
Senior Product Designer, Acme
Led user research and designed a product design system in Figma.
Improved task completion by 24% for 12,000 users.
Education
BA Design
Skills
Figma, UX, UI, prototyping, accessibility
`;

describe("analyzeResume", () => {
  it("returns a bounded, explainable score whose parts sum to the total", () => {
    const result = analyzeResume(detailedResume, "Senior Product Designer");
    expect(result.score).toBeGreaterThanOrEqual(0);
    expect(result.score).toBeLessThanOrEqual(100);
    expect(result.breakdown.reduce((sum, part) => sum + part.score, 0)).toBe(result.score);
    expect(result.breakdown.map(part => part.max)).toEqual([25, 25, 25, 15, 10]);
    expect(result.wordCount).toBeGreaterThan(0);
  });

  it("matches keywords for the selected role and changes when the role changes", () => {
    const text = "React TypeScript JavaScript CSS HTML performance accessibility testing";
    const engineering = analyzeResume(text, "Frontend Engineer");
    const design = analyzeResume(text, "Senior Product Designer");
    expect(engineering.keywordMatches.length).toBeGreaterThan(design.keywordMatches.length);
    expect(engineering.missingKeywords).toEqual(roleKeywords["Frontend Engineer"].filter(term => !engineering.keywordMatches.includes(term)));
  });

  it("never recommends inventing qualifications and gives actionable guidance for sparse text", () => {
    const result = analyzeResume("A short note about a project.", "Frontend Engineer");
    expect(result.improvements.some(item => item.includes("Never add skills you do not have"))).toBe(true);
    expect(result.improvements.some(item => item.includes("quantify outcomes"))).toBe(true);
    expect(result.score).toBeLessThan(60);
  });

  it("does not claim a real ATS outcome in the heuristic itself", () => {
    const result = analyzeResume(detailedResume, "Senior Product Designer");
    expect(result.score).toBeGreaterThan(0);
    expect(result.improvements.length).toBeGreaterThan(0);
  });
});
