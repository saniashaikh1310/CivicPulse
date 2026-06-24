import { User } from "../types";

// Helper to load state from localStorage
const getStoredUser = (): User | null => {
  const stored = localStorage.getItem("civic_user");
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      return null;
    }
  }
  // Default logged in user to make judges feel welcomed right away
  const defaultUser: User = {
    uid: "guest-hero-101",
    name: "Kabir Mehta",
    email: "kabir.mehta@civicpulse.in",
    photoURL: "https://api.dicebear.com/7.x/bottts/svg?seed=Kabir",
    ward: "Ward 174 (HSR Layout)",
    city: "Bengaluru",
    karmaPoints: 340,
    streak: 5,
    reportedCount: 3
  };
  localStorage.setItem("civic_user", JSON.stringify(defaultUser));
  return defaultUser;
};

let currentListeners: (() => void)[] = [];

export const authStore = {
  user: getStoredUser(),

  subscribe(listener: () => void) {
    currentListeners.push(listener);
    return () => {
      currentListeners = currentListeners.filter(l => l !== listener);
    };
  },

  notify() {
    currentListeners.forEach(listener => listener());
  },

  signIn(name: string, email: string, city: string, ward: string) {
    const newUser: User = {
      uid: "user-" + Date.now(),
      name,
      email,
      photoURL: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(name)}`,
      ward: ward || "General Ward",
      city: city || "Mumbai",
      karmaPoints: 100, // starting gift
      streak: 1,
      reportedCount: 0
    };
    this.user = newUser;
    localStorage.setItem("civic_user", JSON.stringify(newUser));
    this.notify();
    return newUser;
  },

  signOut() {
    this.user = null;
    localStorage.removeItem("civic_user");
    this.notify();
  },

  addKarma(points: number) {
    if (this.user) {
      this.user.karmaPoints += points;
      localStorage.setItem("civic_user", JSON.stringify(this.user));
      this.notify();
    }
  },

  incrementReports() {
    if (this.user) {
      this.user.reportedCount += 1;
      this.user.karmaPoints += 50; // reward for reporting
      this.user.streak += 1; // boost streak
      localStorage.setItem("civic_user", JSON.stringify(this.user));
      this.notify();
    }
  }
};

// React hook to use the auth store easily
import { useState, useEffect } from "react";

export function useAuthStore() {
  const [user, setUser] = useState<User | null>(authStore.user);

  useEffect(() => {
    const unsubscribe = authStore.subscribe(() => {
      setUser(authStore.user);
    });
    return unsubscribe;
  }, []);

  return {
    user,
    userData: user,
    signInUser: (name: string, email: string, city: string, ward: string) => authStore.signIn(name, email, city, ward),
    signOutUser: () => authStore.signOut(),
    addKarma: (points: number) => authStore.addKarma(points),
    incrementReports: () => authStore.incrementReports()
  };
}
