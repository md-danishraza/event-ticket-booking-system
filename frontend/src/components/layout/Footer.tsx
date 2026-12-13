export function Footer() {
  return (
    <footer className="border-t border-border/80 bg-background/80 py-6 text-center text-xs text-muted-foreground">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 sm:flex-row sm:px-6">
        <p>
          Pulse<span className="text-primary font-semibold">Tix</span> — Event
          Ticket Booking System
        </p>
        <p className="font-mono">Built with TDD · NestJS · React · RTK Query</p>
      </div>
    </footer>
  );
}
