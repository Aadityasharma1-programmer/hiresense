import { describe, expect, it } from "vitest";
import {
  appendRecruiterMessage,
  parseRecruiterConversations,
  seedRecruiterConversations,
} from "./recruiterMessages";

describe("recruiter demo messages", () => {
  it("provides sample conversations when there is no saved session state", () => {
    const conversations = parseRecruiterConversations(null);

    expect(conversations.length).toBeGreaterThan(0);
    expect(conversations[0].candidateId).toBe("jordan-lee");
    expect(conversations[0].messages.length).toBeGreaterThan(0);
  });

  it("falls back to sample conversations when stored JSON is invalid", () => {
    expect(parseRecruiterConversations("not-json")).toEqual(seedRecruiterConversations);
    expect(parseRecruiterConversations("{\"messages\":[]}")).toEqual(seedRecruiterConversations);
  });

  it("appends a trimmed reply to only the selected conversation", () => {
    const initial = parseRecruiterConversations(null);
    const updated = appendRecruiterMessage(initial, "jordan-lee", {
      id: "reply-1",
      sender: "recruiter",
      text: "  Thanks for sharing that.  ",
      sentAt: "Just now",
    });

    expect(updated[0].messages.at(-1)?.text).toBe("Thanks for sharing that.");
    expect(updated[0].messages).toHaveLength(initial[0].messages.length + 1);
    expect(updated[1]).toEqual(initial[1]);
  });

  it("does not append a blank reply", () => {
    const initial = parseRecruiterConversations(null);
    const updated = appendRecruiterMessage(initial, "jordan-lee", {
      id: "blank-reply",
      sender: "recruiter",
      text: "   ",
      sentAt: "Just now",
    });

    expect(updated).toBe(initial);
  });
});
