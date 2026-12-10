"use client";

import { AssessmentProvider } from "@/lib/assessment";
import { SettingsProvider } from "@/lib/settings";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SettingsProvider>
      <AssessmentProvider>{children}</AssessmentProvider>
    </SettingsProvider>
  );
}
