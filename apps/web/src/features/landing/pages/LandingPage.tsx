import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { buttonClasses } from "@/components/ui/button-variants";
import { docsUrl } from "@/lib/docs-url";
import { TemplateShowcase } from "../components/TemplateShowcase";

const STEPS = [
  {
    number: "01",
    title: "Upload",
    body: "Drop in any product photo — even a quick phone shot taken on the kitchen table.",
  },
  {
    number: "02",
    title: "Pick a style",
    body: "Choose studio-clean for your store, vibrant for Instagram, or an outdoor lifestyle scene.",
  },
  {
    number: "03",
    title: "Download",
    body: "Get a marketing-ready WebP in seconds and find every attempt again in your gallery.",
  },
];

const DOCKET_ROWS = [
  ["Input", "Any product photo"],
  ["Formats", "JPEG · PNG · WebP"],
  ["Styles", "6 studio briefs"],
  ["Pipeline", "Flash → Pro → fallback"],
  ["Cache", "Per-user, $0 repeats"],
  ["Quota", "20 renders / 24h"],
];

const FACTS = [
  { label: "Models", value: "Flash + Pro tiers" },
  { label: "Caching", value: "Content-addressed" },
  { label: "Quota", value: "Rolling 24 hours" },
  { label: "Audit", value: "Every action logged" },
];

const CAPABILITIES = [
  {
    index: "A",
    title: "Tiered AI pipeline",
    body: "Flash styles use the fast model, Pro styles the high-quality one, with an automatic hybrid fallback if a model fails.",
  },
  {
    index: "B",
    title: "Smart result cache",
    body: "The same photo in the same style is served from your cache instantly — and costs nothing.",
  },
  {
    index: "C",
    title: "Fair daily quotas",
    body: "Rolling 24-hour limits keep costs predictable, and you can always see what is left for today.",
  },
  {
    index: "D",
    title: "Audit trail",
    body: "Logins, generations and admin actions are recorded so every cost and change is traceable.",
  },
];

export function LandingPage() {
  return (
    <div className="w-full">
      <section className="border-b border-border">
        <div className="mx-auto grid w-full max-w-6xl gap-12 px-4 py-14 sm:py-20 lg:grid-cols-12 lg:gap-10 lg:py-24">
          <div className="flex flex-col justify-center lg:col-span-7">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-primary">
              AI product photography · Self-hostable
            </p>
            <h1 className="mt-5 max-w-3xl font-display text-5xl leading-[0.92] font-medium tracking-tight text-balance sm:text-6xl lg:text-7xl">
              Turn a phone photo into a <em className="font-normal italic text-primary">studio shot.</em>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Upload the product shot you have. Pick a brief, and the pipeline hands back a marketing-ready
              render — with a per-user cache that makes repeats free.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/register" className={buttonClasses("primary", "lg")}>
                Start rendering <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link to="/login" className={buttonClasses("outline", "lg")}>
                Sign in
              </Link>
              <a
                href={docsUrl("/api/reference/")}
                target="_blank"
                rel="noreferrer"
                className="ml-1 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground"
              >
                API reference ↗
              </a>
            </div>
            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t-2 border-foreground pt-5">
              {[
                ["20 / day", "rolling quota"],
                ["$0", "cached repeats"],
                ["6", "studio styles"],
              ].map(([value, label]) => (
                <div key={label} className="flex flex-col">
                  <dt className="order-2 mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                    {label}
                  </dt>
                  <dd className="order-1 font-display text-2xl leading-none font-medium sm:text-3xl">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="flex items-center lg:col-span-5">
            <aside className="w-full border-2 border-foreground bg-card p-5 shadow-hard-lg sm:p-6">
              <div className="flex items-center justify-between border-b-2 border-foreground pb-3 font-mono text-[10px] font-medium uppercase tracking-[0.16em]">
                <span>Job docket</span>
                <span className="text-primary">Ready</span>
              </div>
              <dl className="divide-y divide-border">
                {DOCKET_ROWS.map(([label, value]) => (
                  <div key={label} className="grid grid-cols-[6.5rem_1fr] gap-3 py-2.5">
                    <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                      {label}
                    </dt>
                    <dd className="font-mono text-[11px] leading-relaxed text-foreground">{value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">
                Every render keeps its original image, template and estimated cost in your gallery — failed
                attempts included.
              </p>
            </aside>
          </div>
        </div>
      </section>

      <section aria-label="Pipeline facts" className="border-b-2 border-foreground bg-foreground text-background">
        <div className="mx-auto grid w-full max-w-6xl grid-cols-2 gap-px bg-background/15 px-4 sm:grid-cols-4">
          {FACTS.map((fact) => (
            <div key={fact.label} className="bg-foreground px-4 py-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-background/45">{fact.label}</p>
              <p className="mt-1.5 font-display text-xl font-medium tracking-tight sm:text-2xl">{fact.value}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="how-heading" className="border-b border-border">
        <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:py-20">
          <div className="grid gap-5 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-primary">Process / 01</p>
              <h2 id="how-heading" className="mt-3 font-display text-4xl leading-[0.98] font-medium tracking-tight sm:text-5xl">
                Three steps, one sitting.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground lg:col-span-4">
              No studio booking, no lighting rig. Bring the product photo you already have and leave with a
              usable asset.
            </p>
          </div>
          <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
            {STEPS.map((step) => (
              <li key={step.number} className="border-t-2 border-foreground pt-5">
                <span className="font-mono text-[11px] font-medium tracking-[0.18em] text-primary">
                  {step.number}
                </span>
                <h3 className="mt-3 font-display text-3xl font-medium tracking-tight">{step.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="styles-heading" className="border-b border-border bg-card/55">
        <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:py-20">
          <div className="grid gap-5 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-primary">Styles / 02</p>
              <h2 id="styles-heading" className="mt-3 font-display text-4xl leading-[0.98] font-medium tracking-tight sm:text-5xl">
                Six briefs, tuned for different channels.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground lg:col-span-4">
              Each style carries its own prompt and model tier. Prompts stay on the server; the client only sees
              the brief.
            </p>
          </div>
          <div className="mt-10">
            <TemplateShowcase />
          </div>
        </div>
      </section>

      <section aria-labelledby="features-heading" className="border-b border-border">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-16 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-4">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-primary">
              Capabilities / 03
            </p>
            <h2 id="features-heading" className="mt-3 font-display text-4xl leading-[0.98] font-medium tracking-tight sm:text-5xl">
              Built like production software, not a demo.
            </h2>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Quotas, caching, audit logs and tiered models are part of the product, not an afterthought.
            </p>
            <a
              href={docsUrl("/architecture/overview/")}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-block font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-foreground underline decoration-primary decoration-2 underline-offset-4 hover:text-primary"
            >
              Read the architecture ↗
            </a>
          </div>
          <ul className="border-t-2 border-foreground lg:col-span-8">
            {CAPABILITIES.map((capability) => (
              <li
                key={capability.index}
                className="grid gap-2 border-b border-border py-6 sm:grid-cols-[3.5rem_1fr]"
              >
                <span className="font-mono text-[11px] font-medium tracking-[0.16em] text-primary">
                  {capability.index}
                </span>
                <div>
                  <h3 className="font-display text-2xl font-medium tracking-tight">{capability.title}</h3>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">{capability.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-foreground text-background">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-16 sm:flex-row sm:items-end sm:justify-between sm:py-20">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-background/45">
              Next session
            </p>
            <h2 className="mt-3 max-w-2xl font-display text-4xl leading-[0.96] font-medium tracking-tight sm:text-5xl">
              Put your product in a better light.
            </h2>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-4">
            <Link to="/register" className={buttonClasses("primary", "lg")}>
              Create account <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link
              to="/login"
              className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-background underline decoration-background/40 underline-offset-4 hover:decoration-background"
            >
              Sign in
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
