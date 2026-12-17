import { Outlet, createFileRoute } from "@tanstack/react-router";
import { requireGuestUser } from "@/lib/router/auth-guards";

export const Route = createFileRoute("/_auth")({
  beforeLoad: ({ context }) => requireGuestUser(context.queryClient),
  component: AuthLayout,
});

function AuthLayout() {
  return (
    <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 py-12 lg:min-h-[calc(100vh-18rem)] lg:grid-cols-[1.05fr_0.95fr] lg:py-16">
      <section className="hidden flex-col justify-between gap-10 lg:flex">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-primary">
            Product Studio / Account
          </p>
          <h1 className="mt-4 max-w-xl font-display text-6xl leading-[0.93] font-medium tracking-tight">
            Every product has a <em className="font-normal italic text-primary">better angle.</em>
          </h1>
          <p className="mt-6 max-w-md text-base leading-relaxed text-muted-foreground">
            Upload the phone shot you already have, pick a studio brief and get a marketing-ready render in
            seconds.
          </p>
        </div>
        <dl className="grid max-w-lg grid-cols-3 gap-4 border-t-2 border-foreground pt-5">
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Quota</dt>
            <dd className="mt-1 font-display text-2xl font-medium">20 / day</dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Cache</dt>
            <dd className="mt-1 font-display text-2xl font-medium">$0 repeats</dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Styles</dt>
            <dd className="mt-1 font-display text-2xl font-medium">6 briefs</dd>
          </div>
        </dl>
      </section>
      <div className="flex justify-center lg:justify-end">
        <Outlet />
      </div>
    </div>
  );
}
