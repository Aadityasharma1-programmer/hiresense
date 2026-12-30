import {
  ArrowRight,
  BriefcaseBusiness,
  ChevronDown,
  CircleHelp,
  LayoutDashboard,
  Mail,
  Settings,
  UserRound,
  Users,
} from "lucide-react";
import { Link, useLocation } from "wouter";

export type RecruiterNavKey = "Dashboard" | "Job openings" | "Candidates" | "Messages" | "Profile";

type RecruiterSidebarProps = {
  active?: RecruiterNavKey;
  roleCount: number;
  candidateCount: number;
  recruiter: {
    name: string;
    initials: string;
    organization: string;
    orgInitial: string;
  };
  onOpenSettings?: () => void;
  onOpenHelp?: () => void;
  onOpenPlans?: () => void;
};

export default function RecruiterSidebar({
  active = "Dashboard",
  roleCount,
  candidateCount,
  recruiter,
  onOpenSettings,
  onOpenHelp,
  onOpenPlans,
}: RecruiterSidebarProps) {
  const [location, setLocation] = useLocation();

  const goToDashboardSection = (sectionId: string) => {
    if (location === "/dashboard") {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    setLocation("/dashboard");
    window.setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
    }, 60);
  };

  return (
    <aside className="app-sidebar">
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
        className="workspace-switch"
        onClick={() => setLocation("/signin")}
        title="Switch workspace or update demo profile"
      >
        <span className="workspace-icon">{recruiter.orgInitial}</span>
        <span>
          <b>{recruiter.organization}</b>
          <small>Illustrative demo data</small>
        </span>
        <ChevronDown size={14} />
      </button>

      <div className="sidebar-label">WORKSPACE</div>
      <nav className="side-nav">
        <Link className={`side-item ${active === "Dashboard" ? "active" : ""}`} href="/dashboard">
          <LayoutDashboard size={17} />
          Dashboard
        </Link>
        <a
          className={`side-item ${active === "Job openings" ? "active" : ""}`}
          href="/dashboard#roles"
          onClick={(e) => {
            e.preventDefault();
            goToDashboardSection("roles");
          }}
        >
          <BriefcaseBusiness size={17} />
          Job openings <span className="side-count">{roleCount}</span>
        </a>
        <a
          className={`side-item ${active === "Candidates" ? "active" : ""}`}
          href="/dashboard#candidates"
          onClick={(e) => {
            e.preventDefault();
            goToDashboardSection("candidates");
          }}
        >
          <Users size={17} />
          Candidates <span className="side-count">{candidateCount}</span>
        </a>
        <Link className={`side-item ${active === "Messages" ? "active" : ""}`} href="/dashboard/messages">
          <Mail size={17} />
          Messages
        </Link>
        <Link className={`side-item ${active === "Profile" ? "active" : ""}`} href="/dashboard/profile">
          <UserRound size={17} />
          Profile
        </Link>
      </nav>

      <div className="sidebar-label side-label-bottom">PREFERENCES</div>
      <nav className="side-nav">
        <a
          className="side-item"
          href="/dashboard?panel=settings"
          onClick={(e) => {
            if (onOpenSettings) {
              e.preventDefault();
              onOpenSettings();
            } else {
              e.preventDefault();
              setLocation("/dashboard?panel=settings");
            }
          }}
        >
          <Settings size={17} />
          Workspace settings
        </a>
        <a
          className="side-item"
          href="/dashboard?panel=help"
          onClick={(e) => {
            if (onOpenHelp) {
              e.preventDefault();
              onOpenHelp();
            } else {
              e.preventDefault();
              setLocation("/dashboard?panel=help");
            }
          }}
        >
          <CircleHelp size={17} />
          Help center
        </a>
      </nav>

      <div className="sidebar-bottom">
        <div className="upgrade-card" id="plans">
          <span className="upgrade-spark">✳</span>
          <b>A little more room?</b>
          <p>Bring your whole team into the conversation.</p>
          <a
            href="/dashboard?panel=plans"
            onClick={(e) => {
              if (onOpenPlans) {
                e.preventDefault();
                onOpenPlans();
              } else {
                e.preventDefault();
                setLocation("/dashboard?panel=plans");
              }
            }}
          >
            Explore plans <ArrowRight size={13} />
          </a>
        </div>
        <button
          type="button"
          className="user-chip"
          onClick={() => setLocation("/dashboard/profile")}
          title="Open recruiter profile"
        >
          <span className="avatar avatar-profile">{recruiter.initials}</span>
          <span>
            <b>{recruiter.name}</b>
            <small>Recruiter</small>
          </span>
          <ChevronDown size={14} />
        </button>
      </div>
    </aside>
  );
}
