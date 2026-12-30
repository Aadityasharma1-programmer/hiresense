import {
  Activity,
  ArrowDownUp,
  ArrowRight,
  Bell,
  BriefcaseBusiness,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Command,
  FileText,
  GraduationCap,
  ListFilter,
  LoaderCircle,
  LockKeyhole,
  Mail,
  Plus,
  RotateCcw,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import RecruiterSidebar from "../components/RecruiterSidebar";
import { candidates as seedCandidates, roles as seedRoles, statusOptions, type Candidate, type CandidateStatus } from "../data";
import {
  getRecruiterDisplay,
  loadDemoCandidates,
  loadDemoProfile,
  loadDemoRoles,
  resetRecruiterDemoData,
  saveDemoCandidates,
  saveDemoRoles,
  type DemoRole,
} from "../lib/demoSession";
import RecruiterMessages from "./RecruiterMessages";

const ResumeReview = lazy(() => import("../components/ResumeReview"));

type InfoPanel = null | "settings" | "help" | "plans";

export default function Dashboard() {
  const [location, setLocation] = useLocation();
  const isMessagesPage = location === "/dashboard/messages";
  const isProfilePage = location === "/dashboard/profile";

  const recruiter = useMemo(() => getRecruiterDisplay(loadDemoProfile()), []);
  const firstName = recruiter.name.split(" ")[0] || "Maya";

  const [items, setItems] = useState<Candidate[]>(loadDemoCandidates);
  const [roleItems, setRoleItems] = useState<DemoRole[]>(loadDemoRoles);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [roleOpen, setRoleOpen] = useState(false);
  const [infoPanel, setInfoPanel] = useState<InfoPanel>(null);
  const [newRoleName, setNewRoleName] = useState("");
  const [newRoleTeam, setNewRoleTeam] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [sortBy, setSortBy] = useState("Best fit");
  const [page, setPage] = useState(0);
  const [query, setQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("All statuses");
  const [role, setRole] = useState("All roles");
  const [activeTab, setActiveTab] = useState("All candidates");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    saveDemoCandidates(items);
  }, [items]);

  useEffect(() => {
    saveDemoRoles(roleItems);
  }, [roleItems]);

  const shortlistedCount = useMemo(() => items.filter((c) => c.shortlisted).length, [items]);
  const needsReviewCount = useMemo(
    () => items.filter((c) => c.status === "Applied" || c.status === "Under review").length,
    [items],
  );

  const filtered = useMemo(
    () =>
      items.filter(
        (c) =>
          (role === "All roles" || c.role === role) &&
          (filterStatus === "All statuses" || c.status === filterStatus) &&
          (activeTab !== "Shortlisted" || c.shortlisted) &&
          (activeTab !== "Needs review" || c.status === "Applied" || c.status === "Under review") &&
          `${c.name} ${c.role} ${c.skills.join(" ")}`.toLowerCase().includes(query.toLowerCase()),
      ),
    [items, query, filterStatus, role, activeTab],
  );

  const sorted = useMemo(
    () =>
      [...filtered].sort((a, b) =>
        sortBy === "Name"
          ? a.name.localeCompare(b.name)
          : sortBy === "Experience"
            ? parseInt(b.experience) - parseInt(a.experience)
            : b.score - a.score,
      ),
    [filtered, sortBy],
  );

  useEffect(() => setPage(0), [query, filterStatus, role, activeTab, sortBy]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("review") === "1") setResumeOpen(true);
    const panel = params.get("panel");
    if (panel === "settings" || panel === "help" || panel === "plans") {
      setInfoPanel(panel);
    }
  }, [location]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (location !== "/dashboard") {
          setLocation("/dashboard");
          window.setTimeout(() => document.getElementById("candidate-search")?.focus(), 40);
        } else {
          document.getElementById("candidate-search")?.focus();
        }
      } else if (e.key === "Escape") {
        setFiltersOpen(false);
        setInfoPanel(null);
        setRoleOpen(false);
        setCompareOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [location, setLocation]);

  const clearPanelQuery = () => {
    if (window.location.search.includes("panel=")) {
      window.history.replaceState(null, "", location);
    }
  };

  const closeResume = () => {
    setResumeOpen(false);
    if (window.location.search.includes("review=1")) {
      window.history.replaceState(null, "", "/dashboard");
    }
  };

  const pageSize = 4;
  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize));
  const pageItems = sorted.slice(page * pageSize, (page + 1) * pageSize);

  const toggleShortlist = (id: string) => {
    setItems((p) =>
      p.map((c) =>
        c.id === id ? { ...c, shortlisted: !c.shortlisted, status: !c.shortlisted ? "Shortlisted" : "Under review" } : c,
      ),
    );
  };

  const updateStatus = (id: string, status: CandidateStatus) =>
    setItems((p) =>
      p.map((c) =>
        c.id === id ? { ...c, status, shortlisted: status === "Shortlisted" ? true : c.shortlisted } : c,
      ),
    );

  const notify = (message = "Illustrative demo action completed.") => {
    setToast(message);
    window.setTimeout(() => setToast(""), 3200);
  };

  const toggleSelected = (id: string) =>
    setSelectedIds((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const selectPage = () =>
    setSelectedIds((p) =>
      pageItems.every((c) => p.includes(c.id))
        ? p.filter((id) => !pageItems.some((c) => c.id === id))
        : [...new Set([...p, ...pageItems.map((c) => c.id)])],
    );

  const createRole = () => {
    if (!newRoleName.trim()) {
      notify("Add a role title first.");
      return;
    }
    setRoleItems((p) => [
      { title: newRoleName.trim(), team: newRoleTeam.trim() || "New team", candidates: 0, color: "coral", status: "Active" },
      ...p,
    ]);
    setNewRoleName("");
    setNewRoleTeam("");
    setRoleOpen(false);
    notify("Role added to this demo workspace.");
  };

  const handleResetDemo = () => {
    resetRecruiterDemoData();
    setItems(seedCandidates);
    setRoleItems(seedRoles);
    setSelectedIds([]);
    setQuery("");
    setRole("All roles");
    setFilterStatus("All statuses");
    setActiveTab("All candidates");
    setInfoPanel(null);
    notify("Demo workspace reset to initial sample data.");
  };

  const activeNav = isMessagesPage ? "Messages" : isProfilePage ? "Profile" : "Dashboard";
  const breadcrumbTitle = isMessagesPage ? "Messages" : isProfilePage ? "Profile" : "Dashboard";

  return (
    <div className="app-shell">
      <RecruiterSidebar
        active={activeNav}
        roleCount={roleItems.length}
        candidateCount={items.length}
        recruiter={recruiter}
        onOpenSettings={() => setInfoPanel("settings")}
        onOpenHelp={() => setInfoPanel("help")}
        onOpenPlans={() => setInfoPanel("plans")}
      />

      <main className="dashboard-main">
        <header className="app-topbar">
          <div className="breadcrumb">
            <span>Workspace</span>
            <ChevronRight size={14} />
            <b>{breadcrumbTitle}</b>
          </div>
          <div className="topbar-actions">
            <button
              className="icon-button top-search"
              onClick={() => {
                if (location !== "/dashboard") {
                  setLocation("/dashboard");
                  window.setTimeout(() => document.getElementById("candidate-search")?.focus(), 40);
                } else {
                  document.getElementById("candidate-search")?.focus();
                }
              }}
            >
              <Search size={15} />
              <span>Quick search</span>
              <kbd>⌘ K</kbd>
            </button>
            <button
              className="icon-button notification-button"
              aria-label="Notifications"
              onClick={() => notify("You’re all caught up in this demo workspace.")}
            >
              <Bell size={17} />
              <i />
            </button>
            <span className="topbar-divider" />
            <button
              type="button"
              className="avatar avatar-profile top-avatar"
              onClick={() => setLocation("/dashboard/profile")}
              aria-label="Open profile"
              title="Open profile"
              style={{ border: 0, cursor: "pointer" }}
            >
              {recruiter.initials}
            </button>
          </div>
        </header>

        <div className="dashboard-content">
          {isMessagesPage ? (
            <RecruiterMessages />
          ) : isProfilePage ? (
            <section className="recruiter-profile-page" aria-labelledby="recruiter-profile-title">
              <div className="dash-heading">
                <div>
                  <div className="date-line">RECRUITER PROFILE · DEMO SESSION</div>
                  <h1 id="recruiter-profile-title">Your profile</h1>
                  <p>Session-only recruiter details for this browser tab.</p>
                </div>
                <div className="heading-actions">
                  <Link className="button button-upload" href="/signin">
                    Edit demo profile
                  </Link>
                  <Link className="button button-orange" href="/dashboard">
                    Back to dashboard <ArrowRight size={15} />
                  </Link>
                </div>
              </div>

              <section className="student-profile-card">
                <div className="student-profile-avatar">{recruiter.initials}</div>
                <div>
                  <div className="date-line">HIRING WORKSPACE</div>
                  <h2>{recruiter.name}</h2>
                  <p>{recruiter.email}</p>
                  <div className="student-profile-details">
                    <span>
                      <BriefcaseBusiness size={14} /> {recruiter.organization}
                    </span>
                    <span>
                      <Users size={14} /> {roleItems.length} open roles · {items.length} sample candidates
                    </span>
                  </div>
                </div>
              </section>

              <div className="trust-note" style={{ marginTop: 18 }}>
                <LockKeyhole size={15} />
                <span>
                  <b>Demo-only profile:</b> these details stay in this browser tab’s session storage. No account or
                  password is created.
                </span>
                <Link className="inline-action" href="/signin?for=student">
                  <GraduationCap size={14} /> Switch to student workspace
                </Link>
              </div>
            </section>
          ) : (
            <>
              <div className="dash-heading">
                <div>
                  <div className="date-line">TUESDAY, DECEMBER 29, 2026</div>
                  <h1>
                    Good morning, {firstName} <span>✳</span>
                  </h1>
                  <p>Here’s your hiring pulse. Let’s find your next great conversation.</p>
                </div>
                <div className="heading-actions">
                  <button className="button button-upload" onClick={() => setResumeOpen(true)}>
                    <FileText size={15} /> Review a resume
                  </button>
                  <button className="button button-orange" onClick={() => setRoleOpen(true)}>
                    <Plus size={17} /> Create a role
                  </button>
                </div>
              </div>

              <div className="metrics-grid" id="insights">
                <div className="metric-card">
                  <div className="metric-label">
                    Active roles <BriefcaseBusiness size={16} />
                  </div>
                  <div className="metric-value">
                    {roleItems.length} <span className="metric-trend positive">Active</span>
                  </div>
                  <div className="metric-caption">in this demo workspace</div>
                  <div className="metric-mini-lines lines-orange">
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                  </div>
                </div>
                <div className="metric-card">
                  <div className="metric-label">
                    Candidates <Users size={16} />
                  </div>
                  <div className="metric-value">
                    {items.length} <span className="metric-trend positive">Sample</span>
                  </div>
                  <div className="metric-caption">illustrative profiles</div>
                  <div className="metric-mini-lines lines-blue">
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                  </div>
                </div>
                <div className="metric-card">
                  <div className="metric-label">
                    Shortlisted <Check size={16} />
                  </div>
                  <div className="metric-value">
                    {shortlistedCount} <span className="metric-trend positive">Saved</span>
                  </div>
                  <div className="metric-caption">across {roleItems.length} roles</div>
                  <div className="metric-mini-lines lines-green">
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                  </div>
                </div>
                <div className="metric-card metric-ai">
                  <div className="metric-label">
                    <span className="sparkle-small">✳</span>Needs review <CircleHelp size={14} />
                  </div>
                  <div className="metric-value">
                    {needsReviewCount} <small>profiles</small>
                  </div>
                  <div className="metric-caption">ready for human review <span>↗</span></div>
                  <div className="time-orbit">✳</div>
                </div>
              </div>

              <div className="dash-section-heading">
                <div>
                  <h2>
                    Open roles <span className="count-badge">{roleItems.length}</span>
                  </h2>
                  <p>Click any role to filter candidates below.</p>
                </div>
                <button
                  type="button"
                  className="inline-action"
                  onClick={() => {
                    setRole("All roles");
                    document.getElementById("roles")?.scrollIntoView({ behavior: "smooth" });
                  }}
                >
                  {role === "All roles" ? "All roles" : "Show all roles"} <ArrowRight size={14} />
                </button>
              </div>

              <div className="roles-row" id="roles">
                {roleItems.map((r, i) => (
                  <button
                    key={r.title}
                    className={`role-card ${role === r.title ? "selected" : ""}`}
                    onClick={() => setRole(role === r.title ? "All roles" : r.title)}
                  >
                    <span className={`role-icon role-icon-${r.color}`}>
                      {[<BriefcaseBusiness size={16} />, <Command size={16} />, <Users size={16} />, <Activity size={16} />][i % 4]}
                    </span>
                    <span className="role-title">{r.title}</span>
                    <span className="role-team">{r.team}</span>
                    <span className="role-foot">
                      <span>
                        <b>{r.candidates}</b> candidates
                      </span>
                      <span className="role-status-dot">● {r.status}</span>
                    </span>
                  </button>
                ))}
              </div>

              <section className="candidate-section" id="candidates">
                <div id="pipeline" className="dash-section-heading candidate-heading">
                  <div>
                    <h2>
                      Candidate matches{" "}
                      <span className="ai-label">
                        <Sparkles size={12} /> AI assisted
                      </span>
                    </h2>
                    <p>Ranked by job-related fit, with evidence to help you decide.</p>
                  </div>
                  <button
                    className="inline-action"
                    onClick={() =>
                      selectedIds.length > 1
                        ? setCompareOpen(true)
                        : notify("Select at least two candidates to compare.")
                    }
                  >
                    Compare selected{selectedIds.length > 0 ? ` (${selectedIds.length})` : ""} <ArrowRight size={14} />
                  </button>
                </div>

                <div className="candidate-toolbar">
                  <div className="candidate-tabs">
                    <button
                      className={activeTab === "All candidates" ? "active" : ""}
                      onClick={() => setActiveTab("All candidates")}
                    >
                      All candidates <span>{items.length}</span>
                    </button>
                    <button
                      className={activeTab === "Shortlisted" ? "active" : ""}
                      onClick={() => setActiveTab("Shortlisted")}
                    >
                      Shortlisted <span>{shortlistedCount}</span>
                    </button>
                    <button
                      className={activeTab === "Needs review" ? "active" : ""}
                      onClick={() => setActiveTab("Needs review")}
                    >
                      Needs review <span>{needsReviewCount}</span>
                    </button>
                  </div>

                  <div className="table-tools">
                    <label className="search-field">
                      <Search size={15} />
                      <input
                        id="candidate-search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search candidates or skills"
                      />
                      <kbd>⌘ K</kbd>
                    </label>
                    <div className="filter-wrap">
                      <button
                        className={`filter-button ${filtersOpen ? "active" : ""}`}
                        onClick={() => setFiltersOpen(!filtersOpen)}
                      >
                        <ListFilter size={15} /> Filters{" "}
                        {(filterStatus !== "All statuses" || role !== "All roles") && <span className="filter-dot" />}
                      </button>
                      {filtersOpen && (
                        <div className="filter-popover">
                          <div className="filter-pop-title">
                            FILTER CANDIDATES
                            <button onClick={() => setFiltersOpen(false)} aria-label="Close filters">
                              <X size={14} />
                            </button>
                          </div>
                          <label>
                            Role
                            <select value={role} onChange={(e) => setRole(e.target.value)}>
                              <option>All roles</option>
                              {roleItems.map((r) => (
                                <option key={r.title}>{r.title}</option>
                              ))}
                            </select>
                          </label>
                          <label>
                            Status
                            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                              <option>All statuses</option>
                              {statusOptions.map((s) => (
                                <option key={s}>{s}</option>
                              ))}
                            </select>
                          </label>
                          <button
                            className="filter-reset"
                            onClick={() => {
                              setRole("All roles");
                              setFilterStatus("All statuses");
                            }}
                          >
                            Reset filters
                          </button>
                        </div>
                      )}
                    </div>
                    <button
                      className="filter-button sort-button"
                      onClick={() =>
                        setSortBy((v) => (v === "Best fit" ? "Name" : v === "Name" ? "Experience" : "Best fit"))
                      }
                      title="Change sort order"
                    >
                      <ArrowDownUp size={14} /> {sortBy} <ChevronDown size={13} />
                    </button>
                  </div>
                </div>

                <div className="candidate-table-wrap">
                  <table className="candidate-table">
                    <thead>
                      <tr>
                        <th>
                          <input
                            type="checkbox"
                            aria-label="Select candidates on this page"
                            checked={pageItems.length > 0 && pageItems.every((c) => selectedIds.includes(c.id))}
                            onChange={selectPage}
                          />
                        </th>
                        <th>Candidate</th>
                        <th>
                          Applied for <ChevronDown size={12} />
                        </th>
                        <th>Experience</th>
                        <th>Skills</th>
                        <th>
                          <span className="table-score-heading">
                            <Sparkles size={11} /> Fit score
                          </span>
                        </th>
                        <th>Status</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {pageItems.map((c) => (
                        <tr key={c.id}>
                          <td>
                            <input
                              type="checkbox"
                              aria-label={`Select ${c.name}`}
                              checked={selectedIds.includes(c.id)}
                              onChange={() => toggleSelected(c.id)}
                            />
                          </td>
                          <td>
                            <Link href={`/candidate/${c.id}`} className="table-person">
                              <span className={`avatar avatar-${c.color}`}>{c.initials}</span>
                              <span>
                                <b>{c.name}</b>
                                <small>{c.location}</small>
                              </span>
                            </Link>
                          </td>
                          <td className="table-role">
                            <Link href={`/candidate/${c.id}`}>{c.role}</Link>
                            <small>{c.applied}</small>
                          </td>
                          <td className="experience-cell">{c.experience}</td>
                          <td>
                            <div className="table-skills">
                              {c.skills.slice(0, 2).map((s) => (
                                <span key={s}>{s}</span>
                              ))}
                              {c.skills.length > 2 && <span className="more-skill">+{c.skills.length - 2}</span>}
                            </div>
                          </td>
                          <td>
                            <Link href={`/candidate/${c.id}`} className="score-cell">
                              <span className={`score-ring score-${c.score > 90 ? "high" : "mid"}`}>
                                <b>{c.score}</b>
                              </span>
                              <span className="score-label">{c.score >= 90 ? "Strong fit" : "Good fit"}</span>
                            </Link>
                          </td>
                          <td>
                            <select
                              className={`status-select status-${c.status.toLowerCase().replaceAll(" ", "-")}`}
                              value={c.status}
                              onChange={(e) => updateStatus(c.id, e.target.value as CandidateStatus)}
                              aria-label={`Change status for ${c.name}`}
                            >
                              {statusOptions.map((s) => (
                                <option key={s}>{s}</option>
                              ))}
                            </select>
                          </td>
                          <td>
                            <button
                              className={`shortlist-button ${c.shortlisted ? "is-shortlisted" : ""}`}
                              onClick={() => toggleShortlist(c.id)}
                              aria-label={`${c.shortlisted ? "Remove" : "Add"} ${c.name} ${c.shortlisted ? "from" : "to"} shortlist`}
                              title={c.shortlisted ? "Remove from shortlist" : "Add to shortlist"}
                            >
                              {c.shortlisted ? <Check size={16} /> : <Plus size={16} />}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {filtered.length === 0 && (
                    <div className="empty-state">
                      <Search size={20} />
                      <b>No candidates match those filters.</b>
                      <span>Try a different role, status, or search term.</span>
                      <button
                        onClick={() => {
                          setQuery("");
                          setRole("All roles");
                          setFilterStatus("All statuses");
                          setActiveTab("All candidates");
                          setPage(0);
                        }}
                      >
                        Clear filters
                      </button>
                    </div>
                  )}

                  <div className="table-footer">
                    <span>
                      Showing <b>{pageItems.length}</b> of {sorted.length} sample profiles
                    </span>
                    <div>
                      <button disabled={page === 0} onClick={() => setPage((p) => Math.max(0, p - 1))}>
                        Previous
                      </button>
                      {Array.from({ length: pageCount }, (_, i) => (
                        <button key={i} className={page === i ? "current-page" : ""} onClick={() => setPage(i)}>
                          {i + 1}
                        </button>
                      ))}
                      <button
                        disabled={page >= pageCount - 1}
                        onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
                      >
                        Next <ArrowRight size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              </section>

              <div className="trust-note" id="settings">
                <ShieldCheck size={15} />
                <span>
                  <b>AI helps surface relevant experience.</b> It doesn't make hiring or rejection decisions. Final
                  decisions always stay with your team.
                </span>
                <button
                  aria-label="About responsible matching"
                  onClick={() => setInfoPanel("help")}
                  title="Learn how fit scores work"
                >
                  <CircleHelp size={14} />
                </button>
              </div>

              <footer className="app-footer" id="help">
                <span>© 2026 HireSense AI</span>
                <span>
                  <LockKeyhole size={12} /> Candidate data is private to your workspace
                </span>
                <Link href="/">
                  About HireSense <ArrowRight size={12} />
                </Link>
              </footer>
            </>
          )}
        </div>
      </main>

      {resumeOpen && (
        <Suspense
          fallback={
            <div className="resume-overlay">
              <section className="resume-dialog resume-processing">
                <LoaderCircle className="resume-spin" />
                <b>Preparing your private resume review…</b>
              </section>
            </div>
          }
        >
          <ResumeReview onClose={closeResume} availableRoles={roleItems} />
        </Suspense>
      )}

      {roleOpen && (
        <div
          className="resume-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setRoleOpen(false);
          }}
        >
          <section className="resume-dialog role-create-dialog" role="dialog" aria-modal="true">
            <header className="resume-modal-head">
              <span className="resume-icon">
                <BriefcaseBusiness size={17} />
              </span>
              <div>
                <div className="resume-kicker">WORKSPACE · NEW ROLE</div>
                <h2>Create a job opening</h2>
              </div>
              <button className="resume-close" onClick={() => setRoleOpen(false)} aria-label="Close">
                <X size={19} />
              </button>
            </header>
            <div className="role-form">
              <label>
                Role title
                <input
                  value={newRoleName}
                  onChange={(e) => setNewRoleName(e.target.value)}
                  placeholder="e.g. UX Researcher"
                  autoFocus
                />
              </label>
              <label>
                Team or department
                <input
                  value={newRoleTeam}
                  onChange={(e) => setNewRoleTeam(e.target.value)}
                  placeholder="e.g. Product"
                />
              </label>
              <p>This role will be added to this local demo session only.</p>
              <button className="button button-orange" onClick={createRole}>
                Create role
              </button>
            </div>
          </section>
        </div>
      )}

      {compareOpen && (
        <div
          className="resume-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setCompareOpen(false);
          }}
        >
          <section className="resume-dialog compare-dialog" role="dialog" aria-modal="true">
            <header className="resume-modal-head">
              <span className="resume-icon">
                <Users size={17} />
              </span>
              <div>
                <div className="resume-kicker">CANDIDATE COMPARISON</div>
                <h2>Compare selected profiles</h2>
              </div>
              <button className="resume-close" onClick={() => setCompareOpen(false)} aria-label="Close">
                <X size={19} />
              </button>
            </header>
            <div className="compare-grid">
              {items
                .filter((c) => selectedIds.includes(c.id))
                .map((c) => (
                  <article key={c.id}>
                    <span className={`avatar avatar-${c.color}`}>{c.initials}</span>
                    <h3>{c.name}</h3>
                    <small>
                      {c.role} · {c.experience}
                    </small>
                    <b className="compare-score">
                      {c.score}% <small>fit</small>
                    </b>
                    <p>{c.skills.slice(0, 4).join(" · ")}</p>
                    <Link href={`/candidate/${c.id}`} onClick={() => setCompareOpen(false)}>
                      Open profile <ArrowRight size={12} />
                    </Link>
                  </article>
                ))}
            </div>
            <footer className="resume-privacy">
              <ShieldCheck size={14} />
              <span>Scores summarize role relevance only. Your team decides whom to advance.</span>
              <button onClick={() => setCompareOpen(false)}>Done</button>
            </footer>
          </section>
        </div>
      )}

      {infoPanel && (
        <div
          className="resume-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setInfoPanel(null);
              clearPanelQuery();
            }
          }}
        >
          <section className="resume-dialog role-create-dialog" role="dialog" aria-modal="true">
            <header className="resume-modal-head">
              <span className="resume-icon">
                {infoPanel === "settings" ? (
                  <Settings size={17} />
                ) : infoPanel === "help" ? (
                  <CircleHelp size={17} />
                ) : (
                  <Sparkles size={17} />
                )}
              </span>
              <div>
                <div className="resume-kicker">
                  {infoPanel === "settings"
                    ? "WORKSPACE · DEMO SETTINGS"
                    : infoPanel === "help"
                      ? "HIRESENSE · HELP CENTER"
                      : "HIRESENSE · DEMO PLANS"}
                </div>
                <h2>
                  {infoPanel === "settings"
                    ? "Workspace settings"
                    : infoPanel === "help"
                      ? "How HireSense works"
                      : "Team & demo workspace"}
                </h2>
              </div>
              <button
                className="resume-close"
                onClick={() => {
                  setInfoPanel(null);
                  clearPanelQuery();
                }}
                aria-label="Close"
              >
                <X size={19} />
              </button>
            </header>

            <div className="role-form">
              {infoPanel === "settings" && (
                <>
                  <p>
                    You are using a browser-only demo workspace for <b>{recruiter.organization}</b>. Candidate
                    statuses, shortlists, roles, notes, and messages stay in this tab’s session storage.
                  </p>
                  <button className="button button-upload" onClick={handleResetDemo}>
                    <RotateCcw size={14} /> Reset sample data
                  </button>
                  <Link className="button button-orange" href="/signin" onClick={() => setInfoPanel(null)}>
                    Update demo profile <ArrowRight size={14} />
                  </Link>
                </>
              )}

              {infoPanel === "help" && (
                <>
                  <p>
                    <b>Fit scores &amp; evidence:</b> Scores summarize job-related criteria only. Sensitive demographic
                    attributes are excluded, and recruiters make every hiring decision.
                  </p>
                  <p>
                    <b>Resume Review:</b> Upload PDF, DOCX, or TXT files to analyze them locally in your browser.
                    Nothing is uploaded to a server.
                  </p>
                  <p>
                    <b>Keyboard shortcut:</b> Press <kbd>⌘ K</kbd> or <kbd>Ctrl + K</kbd> anywhere in the workspace to
                    jump to candidate search.
                  </p>
                </>
              )}

              {infoPanel === "plans" && (
                <>
                  <p>
                    This interactive preview has no billing, subscriptions, or server-side team seats. Every feature —
                    candidate matching, comparison, demo messaging, and local resume review — is unlocked for your
                    session.
                  </p>
                  <Link className="button button-orange" href="/signin" onClick={() => setInfoPanel(null)}>
                    Switch workspace role <ArrowRight size={14} />
                  </Link>
                </>
              )}
            </div>
          </section>
        </div>
      )}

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
