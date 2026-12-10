"use client";

import { createContext, useContext, useMemo, useState } from "react";
import type { PredictRequest, PredictResponse } from "./types";

interface AssessmentValue {
  result: PredictResponse | null;
  lastRequest: PredictRequest | null;
  setAssessment: (result: PredictResponse, request: PredictRequest) => void;
  reset: () => void;
}

const AssessmentContext = createContext<AssessmentValue | null>(null);

/**
 * Assessment data lives in memory only. A full page reload clears it,
 * which is intentional: the app never stores health inputs.
 */
export function AssessmentProvider({ children }: { children: React.ReactNode }) {
  const [result, setResult] = useState<PredictResponse | null>(null);
  const [lastRequest, setLastRequest] = useState<PredictRequest | null>(null);

  const value = useMemo<AssessmentValue>(
    () => ({
      result,
      lastRequest,
      setAssessment: (nextResult, nextRequest) => {
        setResult(nextResult);
        setLastRequest(nextRequest);
      },
      reset: () => {
        setResult(null);
        setLastRequest(null);
      },
    }),
    [result, lastRequest]
  );

  return (
    <AssessmentContext.Provider value={value}>
      {children}
    </AssessmentContext.Provider>
  );
}

export function useAssessment(): AssessmentValue {
  const ctx = useContext(AssessmentContext);
  if (!ctx) {
    throw new Error("useAssessment must be used inside AssessmentProvider");
  }
  return ctx;
}
