import { CivicIssue, Comment } from "../types";

let currentListeners: (() => void)[] = [];

export const issueStore = {
  issues: [] as CivicIssue[],
  loading: false,
  error: null as string | null,

  subscribe(listener: () => void) {
    currentListeners.push(listener);
    return () => {
      currentListeners = currentListeners.filter(l => l !== listener);
    };
  },

  notify() {
    currentListeners.forEach(listener => listener());
  },

  async fetchIssues() {
    this.loading = true;
    this.error = null;
    this.notify();

    try {
      const response = await fetch("/api/issues");
      const json = await response.json();
      if (json.success) {
        this.issues = json.data;
      } else {
        throw new Error(json.message || "Failed to load issues");
      }
    } catch (err: any) {
      console.error("fetchIssues error:", err);
      this.error = err.message || "Could not retrieve civic issues.";
    } finally {
      this.loading = false;
      this.notify();
    }
  },

  async reportIssue(payload: Partial<CivicIssue>) {
    this.loading = true;
    this.notify();

    try {
      const response = await fetch("/api/issues", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const json = await response.json();
      if (json.success) {
        // Prepend to local state
        this.issues.unshift(json.data);
        return { success: true, data: json.data };
      } else {
        throw new Error(json.message || "Failed to submit civic report");
      }
    } catch (err: any) {
      console.error("reportIssue error:", err);
      return { success: false, error: err.message };
    } finally {
      this.loading = false;
      this.notify();
    }
  },

  async voteIssue(id: string) {
    try {
      const response = await fetch(`/api/issues/${id}/vote`, { method: "POST" });
      const json = await response.json();
      if (json.success) {
        this.issues = this.issues.map(issue => {
          if (issue.id === id) {
            return {
              ...issue,
              votes: json.votes,
              karmaPoints: json.karmaPoints
            };
          }
          return issue;
        });
        this.notify();
        return true;
      }
    } catch (err) {
      console.error("voteIssue error:", err);
    }
    return false;
  },

  async addComment(id: string, author: string, text: string) {
    try {
      const response = await fetch(`/api/issues/${id}/comment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ author, text })
      });
      const json = await response.json();
      if (json.success) {
        this.issues = this.issues.map(issue => {
          if (issue.id === id) {
            return {
              ...issue,
              comments: [...issue.comments, json.data]
            };
          }
          return issue;
        });
        this.notify();
        return true;
      }
    } catch (err) {
      console.error("addComment error:", err);
    }
    return false;
  },

  async updateStatus(id: string, status: "Reported" | "In Progress" | "Resolved", remarks?: string) {
    try {
      const response = await fetch(`/api/issues/${id}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, remarks })
      });
      const json = await response.json();
      if (json.success) {
        this.issues = this.issues.map(issue => {
          if (issue.id === id) {
            return json.data;
          }
          return issue;
        });
        this.notify();
        return true;
      }
    } catch (err) {
      console.error("updateStatus error:", err);
    }
    return false;
  }
};

import { useState, useEffect } from "react";

export function useIssueStore() {
  const [issues, setIssues] = useState<CivicIssue[]>(issueStore.issues);
  const [loading, setLoading] = useState<boolean>(issueStore.loading);
  const [error, setError] = useState<string | null>(issueStore.error);

  useEffect(() => {
    const unsubscribe = issueStore.subscribe(() => {
      setIssues([...issueStore.issues]);
      setLoading(issueStore.loading);
      setError(issueStore.error);
    });

    // Auto-fetch if empty
    if (issueStore.issues.length === 0) {
      issueStore.fetchIssues();
    }

    return unsubscribe;
  }, []);

  return {
    issues,
    loading,
    error,
    fetchIssues: () => issueStore.fetchIssues(),
    reportIssue: (payload: Partial<CivicIssue>) => issueStore.reportIssue(payload),
    voteIssue: (id: string) => issueStore.voteIssue(id),
    addComment: (id: string, author: string, text: string) => issueStore.addComment(id, author, text),
    updateStatus: (id: string, status: "Reported" | "In Progress" | "Resolved", remarks?: string) => issueStore.updateStatus(id, status, remarks)
  };
}
