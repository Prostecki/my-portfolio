import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-6 px-4 text-center bg-background text-foreground">
      <p className="font-mono text-sm uppercase tracking-widest text-muted-foreground">
        404
      </p>
      <h1 className="text-3xl md:text-5xl font-bold tracking-tighter">
        This page does not exist
      </h1>
      <p className="max-w-md text-muted-foreground">
        The link may be outdated. Everything lives on the home page.
      </p>
      <Button asChild size="lg" className="rounded-full px-8">
        <Link href="/">Back to portfolio</Link>
      </Button>
    </main>
  );
}
