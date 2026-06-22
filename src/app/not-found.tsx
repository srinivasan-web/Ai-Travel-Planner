import Link from "next/link";
import { MapPinned } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-6 text-center">
      <div className="max-w-md">
        <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <MapPinned aria-hidden="true" />
        </div>
        <h1 className="text-3xl font-semibold tracking-normal">Route not found</h1>
        <p className="mt-3 text-muted-foreground">
          This destination is not available in the planner workspace.
        </p>
        <Button asChild className="mt-6">
          <Link href="/">Go home</Link>
        </Button>
      </div>
    </main>
  );
}
