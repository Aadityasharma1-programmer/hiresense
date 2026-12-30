import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  ChevronRight,
  CircleHelp,
  FileCheck2,
  FileText,
  Link2,
  LockKeyhole,
  Mail,
  MapPin,
  MoreHorizontal,
  Plus,
  Sparkles,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useRoute } from "wouter";
import RecruiterSidebar from "../components/RecruiterSidebar";
import { statusOptions, type CandidateStatus } from "../data";
import {
  getRecruiterDisplay,
  loadCandidateNotes,
  loadDemoCandidates,
  loadDemoProfile,
  loadDemoRoles,
  saveCandidateNote,
  saveDemoCandidates,
} from "../lib/demoSession";
import NotFound from "./NotFound";

function buildScoreBreakdown(score: number) {
  const maxes = [40, 25, 20, 10, 5];
  const labels = [
    "Required skills",
    "Relevant experience",
    "Project relevance",
    "Education & certifications",
    "Preferred skills",
  ];
  const ratio = Math.max(0, Math.min(1, score / 100));
  const raw = maxes.map((max) => Math.round(max * ratio));
  let diff = score - raw.reduce((a, b) => a + b, 0);
  for (let i = 0; diff !== 0 && i < raw.length * 2; i++) {
    const idx = i % raw.length;
    if (diff > 0 && raw[idx] < maxes[idx]) {
      raw[idx] += 1;
      diff -= 1;
    } else if (diff < 0 && raw[idx] > 0) {
      raw[idx] -= 1;
      diff += 1;
    }
  }
  return labels.map((label, i) => ({
    label,
    score: raw[i],
    max: maxes[i],
    pct: Math.round((raw[i] / maxes[i]) * 100),
  }));
}

export default function Candidate() {
  const [matched, params] = useRoute("/candidate/:id");
  const id = matched ? params?.id : "jordan-lee";

  const recruiter = useMemo(() => getRecruiterDisplay(loadDemoProfile()), []);
  const [allCandidates, setAllCandidates] = useState(loadDemoCandidates);
  const allRoles = useMemo(loadDemoRoles, []);

  const person = allCandidates.find((c) => c.id === id);
  const roleInfo = allRoles.find((r) => r.title === person?.role);
  const [, setLocation] = useLocation();

  const [status, setStatus] = useState<CandidateStatus>(person?.status ?? "Under review");
  const [saved, setSaved] = useState(person?.shortlisted ?? false);
  const [toast, setToast] = useState("");
  const [note, setNote] = useState(() => (id ? loadCandidateNotes()[id] ?? "" : ""));
  const [savedNote, setSavedNote] = useState(() => (id ? loadCandidateNotes()[id] ?? "" : ""));

  useEffect(() => {
    if (!person) return;
    setStatus(person.status);
    setSaved(person.shortlisted);
    const existingNote = loadCandidateNotes()[person.id] ?? "";
    setNote(existingNote);
    setSavedNote(existingNote);
  }, [person?.id]);

  if (!person) return <NotFound />;

  const breakdown = buildScoreBreakdown(person.score);

  const notify = (text: string) => {
    setToast(text);
    window.setTimeout(() => setToast(""), 3000);
  };

  const persistCandidateUpdate = (nextStatus: CandidateStatus, nextSaved: boolean) => {
    const updated = allCandidates.map((c) =>
      c.id === person.id ? { ...c, status: nextStatus, shortlisted: nextSaved } : c,
    );
    setAllCandidates(updated);
    saveDemoCandidates(updated);
  };

  return (
    <div className="app-shell">
      <RecruiterSidebar
        active="Candidates"
        roleCount={allRoles.length}
        candidateCount={allCandidates.length}
        recruiter={recruiter}
      />

      <main className="dashboard-main profile-main">
        <header className="app-topbar">
          <div className="breadcrumb">
            <Link href="/dashboard">Workspace</Link>
            <ChevronRight size={14} />
            <Link href="/dashboard#candidates">Candidates</Link>
            <ChevronRight size={14} />
            <b>{person.name}</b>
          </div>
          <div className="topbar-actions">
            <button
              className="icon-button notification-button"
              aria-label="Message candidate"
              title="Open demo messages"
              onClick={() => setLocation(`/dashboard/messages?candidate=${person.id}`)}
            >
              <Mail size={17} />
            </button>
            <span className="topbar-divider" />
            <button
              type="button"
              className="avatar avatar-profile top-avatar"
              onClick={() => setLocation("/dashboard/profile")}
              aria-label="Open profile"
              style={{ border: 0, cursor: "pointer" }}
            >
              {recruiter.initials}
            </button>
          </div>
        </header>

        <div className="profile-content">
          <Link href="/dashboard" className="back-link">
            <ArrowLeft size={15} /> Back to candidates
          </Link>

          <div className="profile-hero">
            <div className={`profile-avatar avatar-${person.color}`}>
              {person.initials}
              <span className="online-dot" />
            </div>
            <div className="profile-heading">
              <div className="profile-eyebrow">
                APPLICATION PROFILE <span>·</span> APPLIED {person.applied.toUpperCase()}
              </div>
              <h1>{person.name}</h1>
              <div className="profile-meta">
                <span>
                  <BriefcaseBusiness size={14} />
                  {person.role}
                </span>
                <i>·</i>
                <span>
                  <MapPin size={14} />
                  {person.location}
                </span>
                <i>·</i>
                <span>
                  <CalendarDays size={14} />
                  {person.experience} experience
                </span>
              </div>
              <a className="profile-email" href={`mailto:${person.email}`}>
                {person.email} <ArrowUpRight size={12} />
              </a>
            </div>
            <div className="profile-actions">
              <select
                value={status}
                onChange={(e) => {
                  const next = e.target.value as CandidateStatus;
                  const nextSaved = next === "Shortlisted" ? true : saved;
                  setStatus(next);
                  if (next === "Shortlisted") setSaved(true);
                  persistCandidateUpdate(next, nextSaved);
                  notify(`Status updated to ${next}.`);
                }}
                className={`status-select profile-status status-${status.toLowerCase().replaceAll(" ", "-")}`}
              >
                {statusOptions.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              <button
                className={`button ${saved ? "button-saved" : "button-orange"}`}
                onClick={() => {
                  const nextSaved = !saved;
                  const nextStatus = nextSaved
                    ? "Shortlisted"
                    : status === "Shortlisted"
                      ? "Under review"
                      : status;
                  setSaved(nextSaved);
                  setStatus(nextStatus);
                  persistCandidateUpdate(nextStatus, nextSaved);
                  notify(nextSaved ? "Added to your shortlist." : "Removed from your shortlist.");
                }}
              >
                {saved ? (
                  <>
                    <Check size={16} /> Shortlisted
                  </>
                ) : (
                  <>
                    <Plus size={16} /> Add to shortlist
                  </>
                )}
              </button>
              <button
                className="profile-more"
                onClick={() => setLocation(`/dashboard/messages?candidate=${person.id}`)}
                aria-label="Message candidate"
                title="Message in demo inbox"
              >
                <MoreHorizontal size={17} />
              </button>
            </div>
          </div>

          <div className="profile-columns">
            <div className="profile-left">
              <section className="profile-card scorecard">
                <div className="profile-card-head">
                  <div>
                    <span className="card-kicker">
                      <Sparkles size={13} /> HIRE SENSE MATCH
                    </span>
                    <h2>{person.score >= 90 ? "A strong alignment" : "Relevant experience"}</h2>
                  </div>
                  <button
                    className="help-icon"
                    title="About this score"
                    onClick={() =>
                      notify("This illustrative score summarizes job-related criteria only; it is not a hiring decision.")
                    }
                  >
                    <CircleHelp size={15} />
                  </button>
                </div>

                <div className="score-summary">
                  <div className="big-score-ring">
                    <div>
                      <b>{person.score}</b>
                      <span>FIT SCORE</span>
                    </div>
                  </div>
                  <div className="score-meaning">
                    <span className="fit-pill">
                      <span /> {person.score >= 90 ? "Strong role fit" : "Good role fit"}
                    </span>
                    <p>A job-specific estimate of relevant experience—not a prediction of job performance.</p>
                    <button
                      onClick={() =>
                        document.getElementById("score-breakdown")?.scrollIntoView({ behavior: "smooth" })
                      }
                    >
                      How we got here <ArrowRight size={13} />
                    </button>
                  </div>
                </div>

                <div className="score-breakdown" id="score-breakdown">
                  <div className="breakdown-head">
                    <b>What supports the match</b>
                    <span>BY JOB CRITERIA</span>
                  </div>
                  {breakdown.map((row) => (
                    <div className="breakdown-row" key={row.label}>
                      <span>{row.label}</span>
                      <div className="breakdown-bar">
                        <i style={{ width: `${row.pct}%` }} />
                      </div>
                      <b>
                        {row.score}
                        <span>/{row.max}</span>
                      </b>
                    </div>
                  ))}
                  <div className="scorecard-foot">
                    <LockKeyhole size={13} /> Score is based on job-related criteria. Your team makes every hiring
                    decision.
                  </div>
                </div>
              </section>

              <section className="profile-card evidence-card-full">
                <div className="profile-card-head">
                  <div>
                    <span className="card-kicker">
                      <FileCheck2 size={13} /> RESUME EVIDENCE
                    </span>
                    <h2>Where the signal comes from</h2>
                  </div>
                  <button className="evidence-action" onClick={() => setLocation("/dashboard?review=1")}>
                    <FileText size={14} /> Review a resume
                  </button>
                </div>
                <div className="evidence-quote">
                  <span className="quote-mark">“</span>
                  <p>{person.evidence.replace(/^“|”$/g, "")}</p>
                  <div className="quote-source">
                    <span>RESUME · {person.company}</span>
                    <span className="source-verified">
                      <Check size={11} /> Extracted text
                    </span>
                  </div>
                </div>
                <div className="evidence-quote second-quote">
                  <span className="quote-mark">“</span>
                  <p>{person.summary}</p>
                  <div className="quote-source">
                    <span>PROFILE SUMMARY · RELEVANT EXPERIENCE</span>
                    <button onClick={() => notify("Evidence trace shown from resume extraction.")}>
                      <Link2 size={11} /> Source
                    </button>
                  </div>
                </div>
              </section>

              <section className="profile-card strengths-card">
                <div className="profile-card-head">
                  <div>
                    <span className="card-kicker">
                      <Sparkles size={13} /> RELEVANT STRENGTHS
                    </span>
                    <h2>Worth a closer look</h2>
                  </div>
                </div>
                <div className="strength-row">
                  <span className="strength-check">
                    <Check size={14} />
                  </span>
                  <span>
                    <b>{person.role} background</b>
                    <small>
                      {person.experience} of relevant experience, most recently at {person.company}.
                    </small>
                  </span>
                </div>
                <div className="strength-row">
                  <span className="strength-check">
                    <Check size={14} />
                  </span>
                  <span>
                    <b>Core skills matched</b>
                    <small>Resume demonstrates {person.skills.slice(0, 3).join(", ")}.</small>
                  </span>
                </div>
                <div className="strength-row">
                  <span className="strength-check">
                    <Check size={14} />
                  </span>
                  <span>
                    <b>Evidence-backed impact</b>
                    <small>{person.evidence.replace(/^“|”$/g, "")}</small>
                  </span>
                </div>
              </section>
            </div>

            <aside className="profile-right">
              <section className="profile-card role-card-detail">
                <div className="profile-card-head">
                  <div>
                    <span className="card-kicker">APPLIED FOR</span>
                    <h2>{person.role}</h2>
                  </div>
                  <button className="role-detail-more" onClick={() => setLocation("/dashboard")}>
                    <ArrowUpRight size={15} />
                  </button>
                </div>
                <div className="role-detail-tags">
                  <span>{roleInfo?.team ?? "Team"}</span>
                  <span>Full time</span>
                  <span>{person.location}</span>
                </div>
                <div className="role-detail-info">
                  <div>
                    <Users size={14} />
                    <span>{roleInfo?.candidates ?? 1} applicants</span>
                  </div>
                  <div>
                    <CalendarDays size={14} />
                    <span>Applied {person.applied}</span>
                  </div>
                  <div>
                    <UserRound size={14} />
                    <span>
                      Hiring manager: <b>{recruiter.name}</b>
                    </span>
                  </div>
                </div>
                <button className="role-open-button" onClick={() => setLocation("/dashboard")}>
                  View role details <ArrowRight size={14} />
                </button>
              </section>

              <section className="profile-card skill-card">
                <div className="profile-card-head">
                  <div>
                    <span className="card-kicker">
                      <Check size={13} /> SKILLS &amp; REQUIREMENTS
                    </span>
                    <h2>Relevant experience</h2>
                  </div>
                </div>
                <p className="skill-helper">From the resume, matched against the role criteria.</p>
                <div className="skill-group-title">
                  MATCHED SKILLS <span>{person.skills.length}</span>
                </div>
                <div className="profile-skill-list">
                  {person.skills.map((s) => (
                    <span key={s} className="profile-skill">
                      <Check size={11} />
                      {s}
                    </span>
                  ))}
                </div>
                <div className="skill-group-title missing-title">
                  NEEDS VERIFICATION <span>{person.missing.length}</span>
                </div>
                {person.missing.map((gap) => (
                  <div className="missing-skill" key={gap}>
                    <span className="missing-indicator">?</span>
                    <span>
                      <b>{gap}</b>
                      <small>Not clearly mentioned in the resume</small>
                    </span>
                    <button
                      title="Ask about this in an interview"
                      onClick={() => notify(`Suggested verification: ask about ${gap}.`)}
                    >
                      <CircleHelp size={14} />
                    </button>
                  </div>
                ))}
                <button
                  className="interview-prompt"
                  onClick={() =>
                    notify(`Suggested prompt: “Tell us about your experience with ${person.missing.join(" and ")}.”`)
                  }
                >
                  <Sparkles size={13} />
                  <span>Suggest an interview question</span>
                  <ArrowRight size={13} />
                </button>
              </section>

              <section className="profile-card recruiter-note">
                <div className="profile-card-head">
                  <div>
                    <span className="card-kicker">
                      <FileText size={13} /> RECRUITER NOTE
                    </span>
                    <h2>A space for your perspective</h2>
                  </div>
                </div>
                <textarea
                  value={note}
                  placeholder="Add a private note for your team…"
                  onChange={(e) => setNote(e.target.value)}
                />
                {savedNote && <div className="saved-note-hint">Saved: {savedNote}</div>}
                <div className="note-foot">
                  <LockKeyhole size={12} /> Only visible to your workspace{" "}
                  <button
                    onClick={() => {
                      const trimmed = note.trim();
                      saveCandidateNote(person.id, trimmed);
                      setSavedNote(trimmed);
                      notify(trimmed ? "Note saved to this demo session." : "Note cleared from this demo session.");
                    }}
                  >
                    Save note
                  </button>
                </div>
              </section>

              <div className="fairness-note">
                <ShieldCheckIcon />
                <span>
                  <b>A fairer first look</b>
                  <small>
                    Only job-related experience informs this match. Sensitive demographic information is never part of
                    the score.
                  </small>
                </span>
              </div>
            </aside>
          </div>

          <footer className="app-footer">
            <span>© 2026 HireSense AI</span>
            <span>
              <LockKeyhole size={12} /> Candidate data is private to your workspace
            </span>
            <Link href="/dashboard">
              Back to dashboard <ArrowRight size={12} />
            </Link>
          </footer>
        </div>

        {toast && (
          <div className="toast-note">
            <span>✳</span>
            {toast}
            <button onClick={() => setToast("")} aria-label="Dismiss notification">
              <X size={14} />
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

function ShieldCheckIcon() {
  return (
    <span className="fairness-icon">
      <FileCheck2 size={16} />
    </span>
  );
}
