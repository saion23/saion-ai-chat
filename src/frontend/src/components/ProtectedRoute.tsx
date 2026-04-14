import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import type { ReactNode } from "react";
import { useEffect } from "react";

interface ProtectedRouteProps {
  children: ReactNode;
  onUnauthenticated?: () => void;
}

export function ProtectedRoute({
  children,
  onUnauthenticated,
}: ProtectedRouteProps) {
  const { loginStatus } = useInternetIdentity();

  useEffect(() => {
    if (loginStatus === "idle") {
      onUnauthenticated?.();
    }
  }, [loginStatus, onUnauthenticated]);

  if (loginStatus === "initializing") {
    return (
      <div
        className="flex h-screen w-full items-center justify-center bg-background"
        data-ocid="auth-loading"
      >
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 rounded-full border-2 border-primary border-t-transparent spin-accent" />
          <p className="text-sm text-muted-foreground font-body">
            Initializing...
          </p>
        </div>
      </div>
    );
  }

  if (loginStatus === "idle") {
    return null;
  }

  return <>{children}</>;
}
