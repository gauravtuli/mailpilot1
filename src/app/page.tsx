"use client";

import { useState, useEffect } from "react";
import { onAuthStateChanged, User, signOut, signInWithPopup, GoogleAuthProvider, OAuthCredential } from "firebase/auth";
import { auth } from "@/lib/firebase";
import Dashboard from "@/components/Dashboard";
import LoginPage from "@/components/LoginPage";
import Header from "@/components/Header";
import { Loader2 } from "lucide-react";

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    provider.addScope('https://www.googleapis.com/auth/gmail.send');
    try {
      const result = await signInWithPopup(auth, provider);
      const credential = result.credential as OAuthCredential;
      const token = credential.accessToken;
      setAccessToken(token ?? null);
      setUser(result.user);
    } catch (error) {
      console.error("Authentication error:", error);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setUser(null);
      setAccessToken(null);
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      {user ? (
        <>
          <Header user={user} onLogout={handleLogout} />
          <Dashboard user={user} accessToken={accessToken} />
        </>
      ) : (
        <LoginPage onLogin={handleLogin} />
      )}
    </main>
  );
}
