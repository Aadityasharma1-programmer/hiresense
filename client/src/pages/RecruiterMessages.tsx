import { ArrowRight, Inbox, LockKeyhole, Mail, Search, Send } from "lucide-react";
import "./recruiter-messages.css";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link } from "wouter";
import { candidates } from "../data";
import { getRecruiterDisplay, loadDemoProfile } from "../lib/demoSession";
import {
  appendRecruiterMessage,
  parseRecruiterConversations,
  RECRUITER_MESSAGES_STORAGE_KEY,
  type RecruiterMessage,
} from "../lib/recruiterMessages";

function loadConversations() {
  try {
    return parseRecruiterConversations(window.sessionStorage.getItem(RECRUITER_MESSAGES_STORAGE_KEY));
  } catch {
    return parseRecruiterConversations(null);
  }
}

function createMessageId() {
  return globalThis.crypto?.randomUUID?.() ?? `message-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export default function RecruiterMessages() {
  const recruiter = useMemo(() => getRecruiterDisplay(loadDemoProfile()), []);
  const [conversations, setConversations] = useState(loadConversations);
  const [activeId, setActiveId] = useState(() => {
    const candidateParam = new URLSearchParams(window.location.search).get("candidate");
    return candidateParam || "jordan-lee";
  });
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState("");

  useEffect(() => {
    try {
      window.sessionStorage.setItem(RECRUITER_MESSAGES_STORAGE_KEY, JSON.stringify(conversations));
    } catch {
      // The inbox still works for this view if browser storage is unavailable.
    }
  }, [conversations]);

  const visibleConversations = useMemo(() => {
    const term = query.trim().toLowerCase();
    return conversations
      .map((conversation) => ({
        conversation,
        candidate: candidates.find((candidate) => candidate.id === conversation.candidateId),
      }))
      .filter(({ conversation, candidate }) => {
        if (!candidate) return false;
        if (!term) return true;
        const latestMessage = conversation.messages.at(-1)?.text ?? "";
        return `${candidate.name} ${candidate.role} ${latestMessage}`.toLowerCase().includes(term);
      })
      .sort((a, b) => {
        const aTime = a.conversation.messages.at(-1)?.sentAt ?? "";
        const bTime = b.conversation.messages.at(-1)?.sentAt ?? "";
        const recencyRank = (time: string) =>
          time === "Just now" ? 3 : time.startsWith("Today") ? 2 : time.startsWith("Yesterday") ? 1 : 0;
        return recencyRank(bTime) - recencyRank(aTime);
      });
  }, [conversations, query]);

  const activeEntry =
    visibleConversations.find(({ conversation }) => conversation.id === activeId) ?? visibleConversations[0];
  const activeConversation = activeEntry?.conversation;
  const activeCandidate = activeEntry?.candidate;

  function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || !activeConversation) return;

    const message: RecruiterMessage = {
      id: createMessageId(),
      sender: "recruiter",
      text,
      sentAt: "Just now",
    };
    setConversations((current) => appendRecruiterMessage(current, activeConversation.id, message));
    setDraft("");
  }

  return (
    <section className="recruiter-messages-page" aria-labelledby="messages-title">
      <div className="recruiter-messages-heading">
        <div>
          <div className="date-line">RECRUITER INBOX · DEMO</div>
          <h1 id="messages-title">Messages</h1>
          <p>Keep a conversation going with the people behind the profiles.</p>
        </div>
        <Link className="inline-action" href="/dashboard">
          Back to dashboard <ArrowRight size={14} />
        </Link>
      </div>

      <div className="recruiter-inbox" aria-label="Recruiter demo inbox">
        <aside className="recruiter-inbox-list" aria-label="Conversations">
          <div className="recruiter-inbox-list-head">
            <div className="recruiter-inbox-title">
              <span>Inbox</span>
              <b>{visibleConversations.length}</b>
            </div>
            <label className="recruiter-message-search">
              <Search size={14} />
              <input
                aria-label="Search conversations"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search people or messages"
              />
            </label>
          </div>
          <div className="recruiter-conversation-list">
            {visibleConversations.map(({ conversation, candidate }) => {
              const lastMessage = conversation.messages.at(-1);
              if (!candidate) return null;
              return (
                <button
                  key={conversation.id}
                  type="button"
                  className={`recruiter-conversation ${activeConversation?.id === conversation.id ? "active" : ""}`}
                  onClick={() => setActiveId(conversation.id)}
                  aria-pressed={activeConversation?.id === conversation.id}
                >
                  <span className={`avatar avatar-${candidate.color}`}>{candidate.initials}</span>
                  <span className="recruiter-conversation-copy">
                    <span className="recruiter-conversation-topline">
                      <b>{candidate.name}</b>
                      <small>{lastMessage?.sentAt ?? ""}</small>
                    </span>
                    <span className="recruiter-conversation-role">{candidate.role}</span>
                    <span className="recruiter-conversation-preview">{lastMessage?.text ?? "No messages yet"}</span>
                  </span>
                </button>
              );
            })}
            {visibleConversations.length === 0 && (
              <div className="recruiter-inbox-empty">
                <Search size={18} />
                <b>No conversations found</b>
                <span>Try another name, role, or message.</span>
              </div>
            )}
          </div>
        </aside>

        <div className="recruiter-thread-panel">
          {activeConversation && activeCandidate ? (
            <>
              <header className="recruiter-thread-header">
                <span className={`avatar avatar-${activeCandidate.color}`}>{activeCandidate.initials}</span>
                <div className="recruiter-thread-person">
                  <b>{activeCandidate.name}</b>
                  <span>{activeCandidate.role} · {activeCandidate.location}</span>
                </div>
                <Link className="recruiter-profile-link" href={`/candidate/${activeCandidate.id}`}>
                  View profile <ArrowRight size={13} />
                </Link>
              </header>

              <div className="recruiter-demo-banner">
                <Mail size={14} />
                <span>
                  Sample conversation. Replies are stored only in this browser session and are not delivered to candidates.
                </span>
              </div>

              <div className="recruiter-thread-body" role="log" aria-live="polite" aria-label={`Conversation with ${activeCandidate.name}`}>
                <div className="recruiter-thread-day">DEMO CONVERSATION</div>
                {activeConversation.messages.map((message) => (
                  <article
                    key={message.id}
                    className={`recruiter-thread-message ${message.sender === "recruiter" ? "from-recruiter" : "from-candidate"}`}
                  >
                    <div className="recruiter-thread-meta">
                      <b>{message.sender === "recruiter" ? `${recruiter.name} · You` : activeCandidate.name}</b>
                      <time>{message.sentAt}</time>
                    </div>
                    <p>{message.text}</p>
                  </article>
                ))}
              </div>

              <form className="recruiter-composer" onSubmit={sendMessage}>
                <label className="visually-hidden" htmlFor="recruiter-message-draft">Write a demo reply</label>
                <input
                  id="recruiter-message-draft"
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  placeholder={`Write a demo reply to ${activeCandidate.name.split(" ")[0]}…`}
                />
                <button type="submit" aria-label="Send demo message" disabled={!draft.trim()}>
                  <Send size={15} />
                  <span>Send</span>
                </button>
              </form>
              <p className="recruiter-composer-note"><LockKeyhole size={12} /> This demo reply stays in this browser tab.</p>
            </>
          ) : (
            <div className="recruiter-thread-empty">
              <span><Inbox size={22} /></span>
              <b>Select a conversation</b>
              <p>Choose a sample conversation from your inbox to view it here.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
