import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { useEffect, useState } from "react";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { ChatPage } from "./pages/ChatPage";
import { LoginPage } from "./pages/LoginPage";

// Ensure dark mode is applied on mount
if (typeof document !== "undefined") {
  document.documentElement.classList.add("dark");
  document.documentElement.style.colorScheme = "dark";
}

export default function App() {
  const { loginStatus } = useInternetIdentity();
  const [view, setView] = useState<"loading" | "login" | "chat">("loading");

  useEffect(() => {
    if (loginStatus === "initializing") {
      setView("loading");
    } else if (loginStatus === "idle") {
      setView("login");
    } else if (loginStatus === "success") {
      setView("chat");
    }
  }, [loginStatus]);

  if (view === "loading") {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <p className="text-sm text-muted-foreground font-body">
            Loading SAION…
          </p>
        </div>
      </div>
    );
  }

  if (view === "login") {
    return <LoginPage />;
  }

  return (
    <ProtectedRoute onUnauthenticated={() => setView("login")}>
      <ChatPage />
    </ProtectedRoute>
  );
}
