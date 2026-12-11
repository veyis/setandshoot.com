"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-canvas text-ink flex min-h-screen items-center justify-center p-6 font-sans antialiased">
        <div className="w-full max-w-md space-y-6 text-center">
          <p className="text-ink-muted font-mono text-xs tracking-[0.2em] uppercase">
            Belin Akguel
          </p>
          <h1 className="font-display text-3xl tracking-tight">Something went wrong</h1>
          <p className="text-ink-muted text-sm leading-relaxed">
            An unexpected error interrupted this page. Try again, or return home.
          </p>
          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => reset()}
              className="bg-accent text-canvas cursor-pointer px-6 py-3 font-mono text-xs tracking-[0.2em] uppercase"
            >
              Try again
            </button>
            <a
              href="/"
              className="border-hairline text-ink border px-6 py-3 font-mono text-xs tracking-[0.2em] uppercase"
            >
              Back to Home
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
