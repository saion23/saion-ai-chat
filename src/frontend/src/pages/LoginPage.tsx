import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { Sparkles } from "lucide-react";
import { motion } from "motion/react";
import { Button } from "../components/ui/button";

export function LoginPage() {
  const { login, loginStatus } = useInternetIdentity();
  const isLoggingIn = loginStatus === "logging-in";

  return (
    <div
      className="relative flex h-screen w-full flex-col items-center justify-center bg-background px-4"
      data-ocid="login-page"
    >
      {/* Ambient glow */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute left-1/2 top-1/3 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/10 blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
        className="relative z-10 flex w-full max-w-sm flex-col items-center gap-8 rounded-2xl border border-border bg-card px-8 py-12 shadow-2xl"
        data-ocid="login-card"
      >
        {/* Logo + Name */}
        <div className="flex flex-col items-center gap-3">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-accent/30 bg-accent/10 shadow-lg">
            <svg
              viewBox="0 0 32 32"
              fill="none"
              className="h-8 w-8"
              aria-hidden="true"
            >
              <path
                d="M6 8C6 6.9 6.9 6 8 6h10l8 8v10c0 1.1-.9 2-2 2H8c-1.1 0-2-.9-2-2V8z"
                className="fill-accent"
                fillOpacity="0.9"
              />
              <path
                d="M18 6l8 8h-6a2 2 0 01-2-2V6z"
                className="fill-accent"
                fillOpacity="0.45"
              />
              <rect
                x="9"
                y="17"
                width="14"
                height="1.5"
                rx="0.75"
                fill="white"
                fillOpacity="0.85"
              />
              <rect
                x="9"
                y="20.5"
                width="9"
                height="1.5"
                rx="0.75"
                fill="white"
                fillOpacity="0.5"
              />
            </svg>
          </div>

          <div className="flex flex-col items-center gap-1">
            <div className="flex items-center gap-2">
              <h1 className="font-display text-3xl font-bold tracking-tight text-foreground">
                SAION
              </h1>
              <span className="rounded bg-accent/20 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-accent">
                AI
              </span>
            </div>
            <p className="text-sm text-muted-foreground">Your AI assistant</p>
          </div>
        </div>

        {/* Feature highlights */}
        <div className="w-full rounded-xl border border-border bg-background/50 p-4 space-y-3">
          {[
            { icon: "🔒", text: "Private & secure with Internet Identity" },
            { icon: "💬", text: "Unlimited AI conversations" },
            { icon: "📚", text: "Full chat history, always available" },
          ].map(({ icon, text }) => (
            <div
              key={text}
              className="flex items-center gap-3 text-sm text-muted-foreground"
            >
              <span className="text-base leading-none">{icon}</span>
              <span className="font-body">{text}</span>
            </div>
          ))}
        </div>

        {/* Sign-in button */}
        <Button
          onClick={() => login()}
          disabled={isLoggingIn}
          className="w-full gap-2 bg-accent text-accent-foreground hover:bg-accent/90 transition-smooth h-12 text-base font-semibold"
          data-ocid="login-btn"
        >
          {isLoggingIn ? (
            <>
              <div className="h-4 w-4 rounded-full border-2 border-accent-foreground border-t-transparent animate-spin" />
              Connecting…
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              Sign in with Internet Identity
            </>
          )}
        </Button>

        <p className="text-xs text-muted-foreground/70 text-center font-body">
          No password needed. Your identity, your control.
        </p>
      </motion.div>
    </div>
  );
}
