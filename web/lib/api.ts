import type { PredictRequest, PredictResponse } from "./types";

export async function predictRisk(
  payload: PredictRequest
): Promise<PredictResponse> {
  const response = await fetch("/api/predict", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const text = await response.text();

  if (!response.ok) {
    let message = text;
    try {
      const parsed = JSON.parse(text) as { detail?: string };
      if (parsed.detail) message = parsed.detail;
    } catch {
      // keep raw text
    }
    throw new Error(message || "Server menolak permintaan.");
  }

  return JSON.parse(text) as PredictResponse;
}
