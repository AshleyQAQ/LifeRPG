"use client";

import { Button } from "@/components/ui/button";
import { reloadJourney } from "@/hooks/use-journey";

export function StorageError({ message }: { message: string }) {
  return (
    <section role="alert" className="mx-auto my-12 max-w-xl rounded-xl border bg-card p-6">
      <h1 className="text-xl font-semibold">Your local data is unavailable</h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">{message}</p>
      <Button className="mt-5" onClick={() => { void reloadJourney(); }}>Try again</Button>
    </section>
  );
}
