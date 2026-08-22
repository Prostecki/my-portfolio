"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error("Unhandled application error:", error);
  }, [error]);

  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-6 px-4 text-center bg-background text-foreground">
      <p className="font-mono text-sm uppercase tracking-widest text-muted-foreground">
        Something broke
      </p>
      <h1 className="text-3xl md:text-5xl font-bold tracking-tighter">
        Unexpected error
      </h1>
      <p className="max-w-md text-muted-foreground">
        This one is on me, not on you. Reloading usually clears it.
      </p>
      {error.digest && (
        <p className="font-mono text-xs text-muted-foreground/70">
          Reference: {error.digest}
        </p>
      )}
      <Button onClick={reset} size="lg" className="rounded-full px-8">
        Try again
      </Button>
    </main>
  );
}
