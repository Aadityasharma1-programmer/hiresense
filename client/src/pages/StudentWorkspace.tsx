import {
  ArrowRight,
  Bell,
  BriefcaseBusiness,
  Camera,
  Check,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Globe,
  GraduationCap,
  Inbox,
  LockKeyhole,
  Mail,
  MapPin,
  MessageSquare,
  Pencil,
  Plus,
  Search,
  Send,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import {
  getInitials,
  loadDemoProfile,
  loadStudentApplied,
  loadStudentConversations,
  saveDemoProfile,
  saveStudentApplied,
  saveStudentConversations,
  type DemoProfile,
  type StudentConversation,
  type WorkExperienceItem,
} from "../lib/demoSession";

const openings = [
  {
    id: "ux-intern",
    title: "UX Design Intern",
    company: "Northstar Studio",
    hrName: "Maya Chen · Design Recruiting",
    location: "New York, NY · Hybrid",
    type: "Internship",
    tags: ["Figma", "User research"],
    posted: "2 days ago",
  },
  {
    id: "front-end",
    title: "Frontend Engineering Intern",
    company: "Juniper Labs",
    hrName: "Devon Park · Engineering HR",
    location: "Remote · US",
    type: "Internship",
    tags: ["React", "TypeScript"],
    posted: "4 days ago",
  },
  {
    id: "people-coord",
    title: "People Operations Assistant",
    company: "Common Ground",
    hrName: "Priya Nair · People Team",
    location: "Brooklyn, NY",
    type: "Part-time",
    tags: ["Communication", "HR"],
    posted: "1 week ago",
  },
];

function createId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function emptyExperience(): WorkExperienceItem {
  return {
    id: createId("exp"),
    role: "",
    company: "",
    duration: "",
    description: "",
  };
}

export default function StudentWorkspace() {
  const [, setLocation] = useLocation();
  const [profile, setProfile] = useState<DemoProfile>(loadDemoProfile);
  const [editingProfile, setEditingProfile] = useState(false);
  const [draftProfile, setDraftProfile] = useState<DemoProfile>(loadDemoProfile);
  const [skillsInput, setSkillsInput] = useState(() => (loadDemoProfile().skills ?? []).join(", "));
  const photoInputRef = useRef<HTMLInputElement>(null);
  const chatInputRef = useRef<HTMLInputElement>(null);

  const [tab, setTab] = useState("Jobs");
  const [applied, setApplied] = useState<string[]>(loadStudentApplied);
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  const [conversations, setConversations] = useState<StudentConversation[]>(loadStudentConversations);
  const [activeConvId, setActiveConvId] = useState<string>(() => loadStudentConversations()[0]?.id ?? "hiresense-demo");
  const [toast, setToast] = useState("");

  useEffect(() => {
    saveStudentApplied(applied);
  }, [applied]);

  useEffect(() => {
    saveStudentConversations(conversations);
  }, [conversations]);

  const notify = (text: string) => {
    setToast(text);
    window.setTimeout(() => setToast(""), 3000);
  };

  const visible = openings.filter((x) =>
    `${x.title} ${x.company} ${x.tags.join(" ")}`.toLowerCase().includes(query.toLowerCase()),
  );
  const display = profile.name?.trim() || "Job Seeker";
  const initials = getInitials(display, "JS");

  const activeConversation =
    conversations.find((c) => c.id === activeConvId) ?? conversations[0];

  const openHrChat = (job: (typeof openings)[number]) => {
    const exists = conversations.find((c) => c.id === job.id);
    if (!exists) {
      const newConv: StudentConversation = {
        id: job.id,
        company: job.company,
        roleTitle: job.title,
        hrName: job.hrName,
        messages: [
          {
            id: createId("msg"),
            sender: "hr",
            text: `Hi ${display.split(" ")[0]}! Thanks for your interest in ${job.title} at ${job.company}. Feel free to ask any questions about the role or team here.`,
            sentAt: "Just now",
          },
        ],
      };
      setConversations((prev) => [newConv, ...prev]);
    }
    setActiveConvId(job.id);
    setTab("Messages");
    window.setTimeout(() => chatInputRef.current?.focus(), 50);
  };

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const text = message.trim();
    if (!text || !activeConversation) return;
    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConversation.id
          ? {
              ...c,
              messages: [
                ...c.messages,
                {
                  id: createId("msg"),
                  sender: "student",
                  text,
                  sentAt: "Just now",
                },
              ],
            }
          : c,
      ),
    );
    setMessage("");
  };

  const handlePhotoUpload = (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      notify("Please select an image file (PNG, JPG, WebP).");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      notify("Please choose an image smaller than 2 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        if (editingProfile) {
          setDraftProfile((prev) => ({ ...prev, photoUrl: reader.result as string }));
        } else {
          const updated = { ...profile, photoUrl: reader.result as string };
          setProfile(updated);
          setDraftProfile(updated);
          saveDemoProfile(updated);
          notify("Profile photo updated.");
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const startEditing = () => {
    setDraftProfile({
      ...profile,
      experiences: profile.experiences?.length ? profile.experiences.map((e) => ({ ...e })) : [],
    });
    setSkillsInput((profile.skills ?? []).join(", "));
    setEditingProfile(true);
  };

  const saveProfileChanges = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedSkills = skillsInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const cleanedExperiences = (draftProfile.experiences ?? []).filter(
      (exp) => exp.role.trim() || exp.company.trim() || exp.description.trim(),
    );
    const updated: DemoProfile = {
      ...draftProfile,
      audience: "student",
      name: draftProfile.name?.trim() || "Job Seeker",
      email: draftProfile.email?.trim() || "",
      headline: draftProfile.headline?.trim() || "",
      location: draftProfile.location?.trim() || "",
      about: draftProfile.about?.trim() || "",
      school: draftProfile.school?.trim() || "",
      program: draftProfile.program?.trim() || "",
      graduationYear: draftProfile.graduationYear?.trim() || "",
      website: draftProfile.website?.trim() || "",
      github: draftProfile.github?.trim() || "",
      linkedin: draftProfile.linkedin?.trim() || "",
      skills: parsedSkills,
      experiences: cleanedExperiences,
    };
    setProfile(updated);
    saveDemoProfile(updated);
    setEditingProfile(false);
    notify("Profile saved to this browser session.");
  };

  const updateExperience = (id: string, field: keyof WorkExperienceItem, value: string) => {
    setDraftProfile((prev) => ({
      ...prev,
      experiences: (prev.experiences ?? []).map((exp) => (exp.id === id ? { ...exp, [field]: value } : exp)),
    }));
  };

  const removeExperience = (id: string) => {
    setDraftProfile((prev) => ({
      ...prev,
      experiences: (prev.experiences ?? []).filter((exp) => exp.id !== id),
    }));
  };

  return (
    <div className="student-shell">
      <aside className="student-sidebar">
        <Link href="/" className="app-brand">
          <span className="brand-mark">
            <span />
          </span>
          <span>
            hire<span className="brand-sense">sense</span>
          </span>
          <span className="brand-ai">AI</span>
        </Link>
        <button
          type="button"
          className="student-workspace-name"
          onClick={() => setLocation("/signin?for=student")}
          title="Update onboarding details"
          style={{ width: "100%", textAlign: "left", cursor: "pointer" }}
        >
          <span>
            <GraduationCap size={17} />
          </span>
          <div>
            <b>Job seeker workspace</b>
            <small>Illustrative demo data</small>
          </div>
          <ChevronDown size={14} />
        </button>
        <div className="sidebar-label">YOUR SEARCH</div>
        <nav className="student-nav">
          {(
            [
              ["Jobs", BriefcaseBusiness],
              ["Applied for", Check],
              ["Messages", Mail],
              ["Profile", UserRound],
            ] as const
          ).map(([label, Icon]) => (
            <button key={label} className={tab === label ? "active" : ""} onClick={() => setTab(label)}>
              <Icon size={16} />
              {label}
              {label === "Applied for" && <span>{applied.length}</span>}
              {label === "Messages" && conversations.length > 1 && <span>{conversations.length}</span>}
            </button>
          ))}
        </nav>
        <div className="student-side-bottom">
          <LockKeyhole size={13} />
          Your demo profile stays in this tab.
        </div>
      </aside>

      <main className="student-main">
        <header className="student-topbar">
          <div className="breadcrumb">
            <span>Job seeker workspace</span>
            <ChevronRight size={14} />
            <b>{tab}</b>
          </div>
          <div>
            <button
              className="icon-button"
              aria-label="Notifications"
              onClick={() => notify("You’re all caught up in this demo workspace.")}
            >
              <Bell size={17} />
            </button>
            <button
              type="button"
              className="avatar avatar-profile"
              onClick={() => setTab("Profile")}
              aria-label="Open profile"
              style={{ border: 0, cursor: "pointer", overflow: "hidden", padding: 0 }}
            >
              {profile.photoUrl ? (
                <img src={profile.photoUrl} alt={display} className="avatar-photo" />
              ) : (
                initials
              )}
            </button>
          </div>
        </header>

        <div className="student-content">
          {tab === "Jobs" && (
            <>
              <div className="student-welcome">
                <div>
                  <div className="date-line">YOUR NEXT STEP STARTS HERE</div>
                  <h1>Hi {display.split(" ")[0]}, what’s next?</h1>
                  <p>Explore illustrative openings, chat with HR, and track the ones you’ve applied for.</p>
                </div>
                <span className="student-welcome-icon">
                  <GraduationCap size={24} />
                </span>
              </div>
              <div className="student-stats">
                <div>
                  <small>APPLIED FOR</small>
                  <b>{applied.length}</b>
                  <span>in this demo session</span>
                </div>
                <div>
                  <small>OPENINGS TO EXPLORE</small>
                  <b>{openings.length - applied.length}</b>
                  <span>sample opportunities</span>
                </div>
                <div>
                  <small>HR CHATS</small>
                  <b>{conversations.length}</b>
                  <span>demo conversations</span>
                </div>
              </div>
              <div className="student-section-head">
                <div>
                  <h2>Openings to explore</h2>
                  <p>Example listings for your job seeker workspace.</p>
                </div>
                <label className="student-search">
                  <Search size={14} />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search roles or skills"
                  />
                </label>
              </div>
              <div className="opening-list">
                {visible.map((job) => (
                  <article className="opening-card" key={job.id}>
                    <div className="opening-symbol">
                      <BriefcaseBusiness size={18} />
                    </div>
                    <div className="opening-main">
                      <div className="opening-company">
                        {job.company} <span>· {job.posted}</span>
                      </div>
                      <h3>{job.title}</h3>
                      <div className="opening-meta">
                        <span>
                          <MapPin size={12} />
                          {job.location}
                        </span>
                        <span>{job.type}</span>
                      </div>
                      <div className="opening-tags">
                        {job.tags.map((t) => (
                          <span key={t}>{t}</span>
                        ))}
                      </div>
                    </div>
                    <div className="opening-actions">
                      <button
                        type="button"
                        className="chat-hr-button"
                        onClick={() => openHrChat(job)}
                        title={`Chat with ${job.company} HR`}
                      >
                        <MessageSquare size={14} /> Chat
                      </button>
                      <button
                        className={applied.includes(job.id) ? "applied-button" : "button button-orange"}
                        onClick={() => {
                          const isRemoving = applied.includes(job.id);
                          setApplied((p) => (isRemoving ? p.filter((id) => id !== job.id) : [...p, job.id]));
                          notify(
                            isRemoving
                              ? `Removed ${job.title} from your demo tracker.`
                              : `Tracked ${job.title} in Applied for (demo only).`,
                          );
                        }}
                      >
                        {applied.includes(job.id) ? (
                          <>
                            <Check size={14} /> Applied
                          </>
                        ) : (
                          <>
                            Apply <ArrowRight size={14} />
                          </>
                        )}
                      </button>
                    </div>
                  </article>
                ))}
                {!visible.length && <div className="student-empty">No sample openings match that search.</div>}
              </div>
              <div className="student-demo-note">
                <LockKeyhole size={14} /> Listings, HR chats, and application actions are illustrative; no employer
                receives an application.
              </div>
            </>
          )}

          {tab === "Applied for" && (
            <>
              <div className="student-welcome">
                <div>
                  <div className="date-line">YOUR OPPORTUNITY TRACKER</div>
                  <h1>Applied for</h1>
                  <p>Keep the roles you’re exploring together in one place.</p>
                </div>
                <span className="student-welcome-icon">
                  <Check size={24} />
                </span>
              </div>
              <div className="opening-list">
                {openings
                  .filter((j) => applied.includes(j.id))
                  .map((job) => (
                    <article className="opening-card" key={job.id}>
                      <div className="opening-symbol">
                        <BriefcaseBusiness size={18} />
                      </div>
                      <div className="opening-main">
                        <div className="opening-company">
                          {job.company}
                          <span> · Sample listing</span>
                        </div>
                        <h3>{job.title}</h3>
                        <div className="opening-meta">
                          <span>
                            <MapPin size={12} />
                            {job.location}
                          </span>
                          <span>Application tracked locally</span>
                        </div>
                      </div>
                      <div className="opening-actions">
                        <button type="button" className="chat-hr-button" onClick={() => openHrChat(job)}>
                          <MessageSquare size={14} /> Chat
                        </button>
                        <button
                          className="applied-button"
                          onClick={() => {
                            setApplied((p) => p.filter((id) => id !== job.id));
                            notify(`Removed ${job.title} from Applied for.`);
                          }}
                        >
                          Remove
                        </button>
                      </div>
                    </article>
                  ))}
                {!applied.length && (
                  <div className="student-empty">No roles tracked yet. Visit Jobs to explore sample openings.</div>
                )}
              </div>
            </>
          )}

          {tab === "Messages" && (
            <>
              <div className="student-welcome">
                <div>
                  <div className="date-line">YOUR INBOX</div>
                  <h1>Messages</h1>
                  <p>Reach out to hiring teams or keep notes for your search (demo session only).</p>
                </div>
                <span className="student-welcome-icon">
                  <Inbox size={24} />
                </span>
              </div>

              <div className="student-chat-layout">
                <aside className="student-chat-list" aria-label="HR conversations">
                  <div className="student-chat-list-head">
                    <span>Conversations</span>
                    <b>{conversations.length}</b>
                  </div>
                  {conversations.map((conv) => {
                    const last = conv.messages.at(-1);
                    return (
                      <button
                        key={conv.id}
                        type="button"
                        className={`student-chat-item ${activeConversation?.id === conv.id ? "active" : ""}`}
                        onClick={() => setActiveConvId(conv.id)}
                      >
                        <span className="avatar avatar-sky">{getInitials(conv.company, "HR")}</span>
                        <span className="student-chat-item-copy">
                          <b>{conv.company}</b>
                          <small>{conv.roleTitle}</small>
                          <span>{last?.text ?? "Start a conversation"}</span>
                        </span>
                      </button>
                    );
                  })}
                </aside>

                <section className="student-message-card student-chat-panel">
                  {activeConversation && (
                    <>
                      <div className="student-message-head">
                        <span className="avatar avatar-sky">{getInitials(activeConversation.company, "HR")}</span>
                        <div>
                          <b>{activeConversation.hrName}</b>
                          <small>
                            {activeConversation.company} · {activeConversation.roleTitle} (Demo)
                          </small>
                        </div>
                      </div>
                      <div className="student-thread">
                        {activeConversation.messages.map((m) => (
                          <div
                            className={`demo-message ${m.sender === "student" ? "own-message" : ""}`}
                            key={m.id}
                          >
                            {m.text}
                          </div>
                        ))}
                      </div>
                      <form onSubmit={sendMessage}>
                        <input
                          ref={chatInputRef}
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          placeholder={`Message ${activeConversation.company} HR…`}
                        />
                        <button type="submit" aria-label="Send message">
                          <Send size={15} />
                        </button>
                      </form>
                    </>
                  )}
                </section>
              </div>
            </>
          )}

          {tab === "Profile" && (
            <>
              <div className="student-welcome">
                <div>
                  <div className="date-line">YOUR CANDIDATE PROFILE</div>
                  <h1>Profile</h1>
                  <p>Build your profile with your photo, bio, work experience, education, and links.</p>
                </div>
                {!editingProfile && (
                  <button type="button" className="button button-orange" onClick={startEditing}>
                    <Pencil size={14} /> Edit profile
                  </button>
                )}
              </div>

              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                className="visually-hidden"
                onChange={(e) => handlePhotoUpload(e.target.files?.[0])}
              />

              {editingProfile ? (
                <form className="wf-edit-form" onSubmit={saveProfileChanges}>
                  <section className="wf-card">
                    <div className="wf-photo-row">
                      <div className="wf-avatar-lg">
                        {draftProfile.photoUrl ? (
                          <img src={draftProfile.photoUrl} alt={draftProfile.name || "Profile"} />
                        ) : (
                          getInitials(draftProfile.name || "JS", "JS")
                        )}
                      </div>
                      <div className="wf-photo-actions">
                        <b>Profile photo</b>
                        <small>PNG or JPG up to 2 MB · stored in this browser tab</small>
                        <div className="wf-photo-buttons">
                          <button
                            type="button"
                            className="button button-upload"
                            onClick={() => photoInputRef.current?.click()}
                          >
                            <Camera size={14} /> {draftProfile.photoUrl ? "Change photo" : "Add photo"}
                          </button>
                          {draftProfile.photoUrl && (
                            <button
                              type="button"
                              className="wf-text-btn"
                              onClick={() => setDraftProfile((p) => ({ ...p, photoUrl: "" }))}
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="wf-grid-2">
                      <label>
                        Full name
                        <input
                          required
                          value={draftProfile.name ?? ""}
                          onChange={(e) => setDraftProfile((p) => ({ ...p, name: e.target.value }))}
                          placeholder="e.g. Alex Rivera"
                        />
                      </label>
                      <label>
                        Email
                        <input
                          type="email"
                          value={draftProfile.email ?? ""}
                          onChange={(e) => setDraftProfile((p) => ({ ...p, email: e.target.value }))}
                          placeholder="you@example.com"
                        />
                      </label>
                      <label>
                        Headline / Target role
                        <input
                          value={draftProfile.headline ?? ""}
                          onChange={(e) => setDraftProfile((p) => ({ ...p, headline: e.target.value }))}
                          placeholder="e.g. Product Designer · Open to internships"
                        />
                      </label>
                      <label>
                        Location
                        <input
                          value={draftProfile.location ?? ""}
                          onChange={(e) => setDraftProfile((p) => ({ ...p, location: e.target.value }))}
                          placeholder="e.g. New York, NY · Remote"
                        />
                      </label>
                    </div>

                    <label className="wf-field-full">
                      About
                      <textarea
                        rows={4}
                        value={draftProfile.about ?? ""}
                        onChange={(e) => setDraftProfile((p) => ({ ...p, about: e.target.value }))}
                        placeholder="Share a short summary of your background, interests, and what you're looking for next…"
                      />
                    </label>
                  </section>

                  <section className="wf-card">
                    <div className="wf-card-head">
                      <div>
                        <h3>Work experience</h3>
                        <small>Add internships, part-time roles, or relevant projects.</small>
                      </div>
                      <button
                        type="button"
                        className="button button-upload"
                        onClick={() =>
                          setDraftProfile((p) => ({
                            ...p,
                            experiences: [...(p.experiences ?? []), emptyExperience()],
                          }))
                        }
                      >
                        <Plus size={14} /> Add experience
                      </button>
                    </div>

                    {(draftProfile.experiences ?? []).length === 0 ? (
                      <div className="wf-empty-inline">
                        No work experience added yet. Click “Add experience” to include a role.
                      </div>
                    ) : (
                      <div className="wf-exp-edit-list">
                        {(draftProfile.experiences ?? []).map((exp) => (
                          <div className="wf-exp-edit-item" key={exp.id}>
                            <div className="wf-grid-3">
                              <label>
                                Role / Title
                                <input
                                  value={exp.role}
                                  onChange={(e) => updateExperience(exp.id, "role", e.target.value)}
                                  placeholder="e.g. UX Design Intern"
                                />
                              </label>
                              <label>
                                Company
                                <input
                                  value={exp.company}
                                  onChange={(e) => updateExperience(exp.id, "company", e.target.value)}
                                  placeholder="e.g. Northstar Studio"
                                />
                              </label>
                              <label>
                                Dates / Duration
                                <input
                                  value={exp.duration}
                                  onChange={(e) => updateExperience(exp.id, "duration", e.target.value)}
                                  placeholder="e.g. May 2025 – Aug 2025"
                                />
                              </label>
                            </div>
                            <label className="wf-field-full">
                              Description
                              <textarea
                                rows={2}
                                value={exp.description}
                                onChange={(e) => updateExperience(exp.id, "description", e.target.value)}
                                placeholder="What did you build, ship, or learn?"
                              />
                            </label>
                            <button
                              type="button"
                              className="wf-remove-exp"
                              onClick={() => removeExperience(exp.id)}
                            >
                              <Trash2 size={13} /> Remove role
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>

                  <section className="wf-card">
                    <h3>Education, skills &amp; links</h3>
                    <div className="wf-grid-3">
                      <label>
                        School or university
                        <input
                          value={draftProfile.school ?? ""}
                          onChange={(e) => setDraftProfile((p) => ({ ...p, school: e.target.value }))}
                          placeholder="e.g. Northstar University"
                        />
                      </label>
                      <label>
                        Program / Major
                        <input
                          value={draftProfile.program ?? ""}
                          onChange={(e) => setDraftProfile((p) => ({ ...p, program: e.target.value }))}
                          placeholder="e.g. B.S. Computer Science"
                        />
                      </label>
                      <label>
                        Graduation year
                        <input
                          value={draftProfile.graduationYear ?? ""}
                          onChange={(e) => setDraftProfile((p) => ({ ...p, graduationYear: e.target.value }))}
                          placeholder="e.g. 2027"
                        />
                      </label>
                    </div>

                    <label className="wf-field-full">
                      Skills (comma-separated)
                      <input
                        value={skillsInput}
                        onChange={(e) => setSkillsInput(e.target.value)}
                        placeholder="e.g. React, TypeScript, Figma, User research"
                      />
                    </label>

                    <div className="wf-grid-3">
                      <label>
                        Website / Portfolio
                        <input
                          value={draftProfile.website ?? ""}
                          onChange={(e) => setDraftProfile((p) => ({ ...p, website: e.target.value }))}
                          placeholder="https://yoursite.com"
                        />
                      </label>
                      <label>
                        GitHub
                        <input
                          value={draftProfile.github ?? ""}
                          onChange={(e) => setDraftProfile((p) => ({ ...p, github: e.target.value }))}
                          placeholder="https://github.com/username"
                        />
                      </label>
                      <label>
                        LinkedIn
                        <input
                          value={draftProfile.linkedin ?? ""}
                          onChange={(e) => setDraftProfile((p) => ({ ...p, linkedin: e.target.value }))}
                          placeholder="https://linkedin.com/in/username"
                        />
                      </label>
                    </div>
                  </section>

                  <div className="wf-form-actions">
                    <button
                      type="button"
                      className="button button-upload"
                      onClick={() => setEditingProfile(false)}
                    >
                      Cancel
                    </button>
                    <button type="submit" className="button button-orange">
                      <Check size={15} /> Save profile
                    </button>
                  </div>
                </form>
              ) : (
                <div className="wf-profile-view">
                  <section className="wf-card wf-hero-card">
                    <div className="wf-avatar-wrap">
                      <div className="wf-avatar-lg">
                        {profile.photoUrl ? (
                          <img src={profile.photoUrl} alt={display} />
                        ) : (
                          initials
                        )}
                      </div>
                      <button
                        type="button"
                        className="wf-photo-pill"
                        onClick={() => photoInputRef.current?.click()}
                        title="Upload or change photo"
                      >
                        <Camera size={12} /> {profile.photoUrl ? "Change" : "Add photo"}
                      </button>
                    </div>

                    <div className="wf-hero-info">
                      <div className="date-line">JOB SEEKER PROFILE</div>
                      <h2>{display}</h2>
                      <p className="wf-headline">
                        {profile.headline || "Add a headline to highlight the roles you’re looking for"}
                      </p>
                      <div className="student-profile-details">
                        {profile.location && (
                          <span>
                            <MapPin size={13} />
                            {profile.location}
                          </span>
                        )}
                        {profile.email && (
                          <span>
                            <Mail size={13} />
                            {profile.email}
                          </span>
                        )}
                        {profile.school && (
                          <span>
                            <GraduationCap size={13} />
                            {profile.school}
                            {profile.program ? ` · ${profile.program}` : ""}
                            {profile.graduationYear ? ` (${profile.graduationYear})` : ""}
                          </span>
                        )}
                      </div>
                    </div>
                  </section>

                  <section className="wf-card">
                    <div className="wf-card-head">
                      <h3>About</h3>
                      <button type="button" className="wf-text-btn" onClick={startEditing}>
                        Edit
                      </button>
                    </div>
                    <p className="wf-body-copy">
                      {profile.about || "Tell hiring teams about your background, projects, and what you want to build next."}
                    </p>
                  </section>

                  <section className="wf-card">
                    <div className="wf-card-head">
                      <h3>Work experience</h3>
                      <button type="button" className="wf-text-btn" onClick={startEditing}>
                        + Add / Edit
                      </button>
                    </div>
                    {profile.experiences && profile.experiences.length > 0 ? (
                      <div className="wf-exp-list">
                        {profile.experiences.map((exp) => (
                          <article className="wf-exp-item" key={exp.id}>
                            <div className="wf-exp-icon">
                              <BriefcaseBusiness size={15} />
                            </div>
                            <div>
                              <b>{exp.role || "Role"}</b>
                              <small>
                                {exp.company || "Company"}
                                {exp.duration ? ` · ${exp.duration}` : ""}
                              </small>
                              {exp.description && <p>{exp.description}</p>}
                            </div>
                          </article>
                        ))}
                      </div>
                    ) : (
                      <p className="wf-muted">No work experience added yet. Click “Edit profile” to add your roles.</p>
                    )}
                  </section>

                  <div className="wf-two-col">
                    <section className="wf-card">
                      <h3>Education</h3>
                      <p className="wf-edu-title">{profile.school || "School not added"}</p>
                      <p className="wf-muted">
                        {profile.program || "Program not added"}
                        {profile.graduationYear ? ` · Class of ${profile.graduationYear}` : ""}
                      </p>
                    </section>

                    <section className="wf-card">
                      <h3>Skills &amp; Links</h3>
                      {profile.skills && profile.skills.length > 0 ? (
                        <div className="opening-tags" style={{ marginTop: 0, marginBottom: 12, flexWrap: "wrap" }}>
                          {profile.skills.map((s) => (
                            <span key={s}>{s}</span>
                          ))}
                        </div>
                      ) : (
                        <p className="wf-muted" style={{ marginBottom: 10 }}>
                          No skills added yet.
                        </p>
                      )}
                      <div className="wf-links-row">
                        {profile.website && (
                          <a href={profile.website} target="_blank" rel="noreferrer">
                            <Globe size={13} /> Portfolio <ExternalLink size={11} />
                          </a>
                        )}
                        {profile.github && (
                          <a href={profile.github} target="_blank" rel="noreferrer">
                            GitHub <ExternalLink size={11} />
                          </a>
                        )}
                        {profile.linkedin && (
                          <a href={profile.linkedin} target="_blank" rel="noreferrer">
                            LinkedIn <ExternalLink size={11} />
                          </a>
                        )}
                      </div>
                    </section>
                  </div>
                </div>
              )}

              <p className="student-demo-note">
                <LockKeyhole size={14} /> These details stay in this tab’s session storage. There is no secure
                account or server-side profile.
              </p>
            </>
          )}
        </div>
      </main>

      {toast && (
        <div className="toast-note">
          <span>✳</span>
          {toast}
          <button onClick={() => setToast("")} aria-label="Dismiss notification">
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
