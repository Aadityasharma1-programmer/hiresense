import { candidates as seedCandidates, roles as seedRoles, type Candidate } from "../data";

export type DemoRole = (typeof seedRoles)[number];

export type WorkExperienceItem = {
  id: string;
  role: string;
  company: string;
  duration: string;
  description: string;
};

export type DemoProfile = {
  audience?: "hiring" | "student";
  name?: string;
  email?: string;
  organization?: string;
  school?: string;
  program?: string;
  graduationYear?: string;
  headline?: string;
  location?: string;
  about?: string;
  photoUrl?: string;
  skills?: string[];
  website?: string;
  github?: string;
  linkedin?: string;
  experiences?: WorkExperienceItem[];
};

export type StudentChatMessage = {
  id: string;
  sender: "student" | "hr";
  text: string;
  sentAt: string;
};

export type StudentConversation = {
  id: string;
  company: string;
  roleTitle: string;
  hrName: string;
  messages: StudentChatMessage[];
};

export const DEMO_PROFILE_KEY = "hiresense-demo-profile";
export const DEMO_CANDIDATES_KEY = "hiresense-demo-candidates";
export const DEMO_ROLES_KEY = "hiresense-demo-roles";
export const DEMO_NOTES_KEY = "hiresense-demo-notes";
export const STUDENT_APPLIED_KEY = "hiresense-student-applied";
export const STUDENT_THREAD_KEY = "hiresense-student-thread";
export const STUDENT_THREADS_KEY = "hiresense-student-hr-threads";
export const RECRUITER_MESSAGES_KEY = "hiresense-recruiter-demo-messages";

export function getInitials(name: string, fallback = "HS"): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return fallback;
  return parts
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function loadDemoProfile(): DemoProfile {
  try {
    const raw = window.sessionStorage.getItem(DEMO_PROFILE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as DemoProfile) : {};
  } catch {
    return {};
  }
}

export function saveDemoProfile(profile: DemoProfile): void {
  try {
    window.sessionStorage.setItem(DEMO_PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function getRecruiterDisplay(profile: DemoProfile) {
  const isHiring = !profile.audience || profile.audience === "hiring";
  const name = isHiring && profile.name?.trim() ? profile.name.trim() : "Maya Chen";
  const organization = isHiring && profile.organization?.trim() ? profile.organization.trim() : "Northstar Studio";
  const email = isHiring && profile.email?.trim() ? profile.email.trim() : "maya.chen@northstar.demo";
  return {
    name,
    initials: getInitials(name, "MC"),
    organization,
    orgInitial: organization[0]?.toUpperCase() || "N",
    email,
  };
}

export function loadDemoCandidates(): Candidate[] {
  try {
    const raw = window.sessionStorage.getItem(DEMO_CANDIDATES_KEY);
    if (!raw) return seedCandidates;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? (parsed as Candidate[]) : seedCandidates;
  } catch {
    return seedCandidates;
  }
}

export function saveDemoCandidates(items: Candidate[]): void {
  try {
    window.sessionStorage.setItem(DEMO_CANDIDATES_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage errors
  }
}

export function loadDemoRoles(): DemoRole[] {
  try {
    const raw = window.sessionStorage.getItem(DEMO_ROLES_KEY);
    if (!raw) return seedRoles;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? (parsed as DemoRole[]) : seedRoles;
  } catch {
    return seedRoles;
  }
}

export function saveDemoRoles(items: DemoRole[]): void {
  try {
    window.sessionStorage.setItem(DEMO_ROLES_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage errors
  }
}

export function loadCandidateNotes(): Record<string, string> {
  try {
    const raw = window.sessionStorage.getItem(DEMO_NOTES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as Record<string, string>) : {};
  } catch {
    return {};
  }
}

export function saveCandidateNote(candidateId: string, note: string): void {
  try {
    const notes = loadCandidateNotes();
    if (note.trim()) {
      notes[candidateId] = note.trim();
    } else {
      delete notes[candidateId];
    }
    window.sessionStorage.setItem(DEMO_NOTES_KEY, JSON.stringify(notes));
  } catch {
    // Ignore storage errors
  }
}

export function loadStudentApplied(): string[] {
  try {
    const raw = window.sessionStorage.getItem(STUDENT_APPLIED_KEY);
    if (!raw) return ["ux-intern"];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as string[]) : ["ux-intern"];
  } catch {
    return ["ux-intern"];
  }
}

export function saveStudentApplied(ids: string[]): void {
  try {
    window.sessionStorage.setItem(STUDENT_APPLIED_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage errors
  }
}

export function loadStudentThread(): string[] {
  try {
    const raw = window.sessionStorage.getItem(STUDENT_THREAD_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as string[]) : [];
  } catch {
    return [];
  }
}

export function saveStudentThread(messages: string[]): void {
  try {
    window.sessionStorage.setItem(STUDENT_THREAD_KEY, JSON.stringify(messages));
  } catch {
    // Ignore storage errors
  }
}

const defaultStudentConversations: StudentConversation[] = [
  {
    id: "hiresense-demo",
    company: "HireSense",
    roleTitle: "Demo Inbox",
    hrName: "HireSense demo inbox",
    messages: [
      {
        id: "hs-welcome",
        sender: "hr",
        text: "Welcome to your job seeker workspace. Click Chat on any opening to reach out to HR, or try sending a demo note here.",
        sentAt: "Demo session",
      },
    ],
  },
];

export function loadStudentConversations(): StudentConversation[] {
  try {
    const raw = window.sessionStorage.getItem(STUDENT_THREADS_KEY);
    if (!raw) return defaultStudentConversations;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0
      ? (parsed as StudentConversation[])
      : defaultStudentConversations;
  } catch {
    return defaultStudentConversations;
  }
}

export function saveStudentConversations(conversations: StudentConversation[]): void {
  try {
    window.sessionStorage.setItem(STUDENT_THREADS_KEY, JSON.stringify(conversations));
  } catch {
    // Ignore storage errors
  }
}

export function resetRecruiterDemoData(): void {
  try {
    window.sessionStorage.removeItem(DEMO_CANDIDATES_KEY);
    window.sessionStorage.removeItem(DEMO_ROLES_KEY);
    window.sessionStorage.removeItem(DEMO_NOTES_KEY);
    window.sessionStorage.removeItem(RECRUITER_MESSAGES_KEY);
  } catch {
    // Ignore storage errors
  }
}
