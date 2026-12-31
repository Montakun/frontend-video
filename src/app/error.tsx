"use client";

import { useEffect } from "react";
import { reportError } from "../lib/errors";

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    console.error(error);
    reportError(error);
  }, [error]);
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-2xl font-semibold">Something broke</h1>
      <p>We couldn&apos;t load this page. Try again in a moment.</p>
      <button type="button" onClick={reset} className="underline underline-offset-4">
        Try again
      </button>
    </main>
  );
}
