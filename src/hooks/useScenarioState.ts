import { useCallback, useEffect, useState } from "react";
import { APP_CONFIG, isValidScenarioId } from "@/config";
import type { DemoScenarioId } from "@/domain";

function readScenarioFromUrl(): DemoScenarioId {
  if (typeof window === "undefined") {
    return APP_CONFIG.defaultScenario;
  }
  const params = new URLSearchParams(window.location.search);
  const raw = params.get(APP_CONFIG.scenarioQueryParam);
  return isValidScenarioId(raw) ? raw : APP_CONFIG.defaultScenario;
}

export function useScenarioState(): readonly [DemoScenarioId, (next: DemoScenarioId) => void] {
  const [scenarioId, setScenarioIdState] = useState<DemoScenarioId>(readScenarioFromUrl);

  const setScenarioId = useCallback((next: DemoScenarioId) => {
    setScenarioIdState(next);
    if (typeof window === "undefined") {
      return;
    }
    const url = new URL(window.location.href);
    if (next === APP_CONFIG.defaultScenario) {
      url.searchParams.delete(APP_CONFIG.scenarioQueryParam);
    } else {
      url.searchParams.set(APP_CONFIG.scenarioQueryParam, next);
    }
    window.history.replaceState({}, "", url.toString());
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setScenarioIdState(readScenarioFromUrl());
    };
    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  return [scenarioId, setScenarioId] as const;
}
