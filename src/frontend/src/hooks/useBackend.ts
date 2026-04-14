import { useActor, useInternetIdentity } from "@caffeineai/core-infrastructure";
import { createActor } from "../backend";

export function useBackend() {
  const { actor, isFetching } = useActor(createActor);
  const { identity, loginStatus, isLoginSuccess } = useInternetIdentity();

  return {
    actor,
    isActorReady: !!actor && !isFetching,
    identity,
    isAuthenticated: isLoginSuccess,
    loginStatus,
  };
}
