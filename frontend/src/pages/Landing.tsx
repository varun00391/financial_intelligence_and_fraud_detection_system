import { Link } from "react-router-dom";

const features = [
  {
    title: "Spot risky payments early",
    body: "Every payment is checked in moments so unusual activity is surfaced before it becomes a problem for you or your customers.",
    icon: "⚡",
    tint: "from-violet-100 to-indigo-50",
  },
  {
    title: "Clear, human explanations",
    body: "When something needs attention, you see why in plain language—not spreadsheets of jargon—so teams can act with confidence.",
    icon: "💬",
    tint: "from-rose-50 to-orange-50",
  },
  {
    title: "One place for alerts & cases",
    body: "Prioritized queues and simple case views help your team focus on what matters first, without jumping between tools.",
    icon: "📋",
    tint: "from-teal-50 to-cyan-50",
  },
  {
    title: "Built for how you already work",
    body: "Designed for fraud teams, risk leads, and operations who need speed, auditability, and a calm day-to-day experience.",
    icon: "🤝",
    tint: "from-amber-50 to-yellow-50",
  },
];

const steps = [
  {
    step: "1",
    title: "Sign up & sign in",
    body: "Create your workspace in a minute. Your session stays secure so only your team sees your data.",
  },
  {
    step: "2",
    title: "Review activity at a glance",
    body: "Open your dashboard to see system status, open items needing review, and cases your team is working.",
  },
  {
    step: "3",
    title: "Dig in when you need to",
    body: "Check a single payment, read the story behind a flag, and track cases from first alert to resolution.",
  },
];

export function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-violet-50/80 via-white to-teal-50/60">
      <header className="sticky top-0 z-20 border-b border-slate-200/60 bg-white/75 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-mint-500 text-lg font-bold text-white shadow-soft">
              AI
            </span>
            <span className="font-display text-xl font-semibold text-ink-800">AIFIDE</span>
          </Link>
          <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
            <a href="#features" className="transition hover:text-brand-600">
              What you get
            </a>
            <a href="#how" className="transition hover:text-brand-600">
              How it works
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className="rounded-full px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Sign in
            </Link>
            <Link
              to="/register"
              className="rounded-full bg-gradient-to-r from-brand-500 to-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-brand-500/25 transition hover:from-brand-600 hover:to-brand-700"
            >
              Get started
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden px-4 pb-20 pt-16 sm:pt-24">
          <div className="pointer-events-none absolute -right-24 top-0 h-96 w-96 rounded-full bg-gradient-to-br from-brand-200/40 to-mint-200/30 blur-3xl" />
          <div className="pointer-events-none absolute -left-32 bottom-0 h-80 w-80 rounded-full bg-gradient-to-tr from-rose-200/30 to-amber-100/40 blur-3xl" />
          <div className="relative mx-auto max-w-3xl text-center">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand-200/80 bg-white/80 px-4 py-1.5 text-xs font-semibold uppercase tracking-wide text-brand-700 shadow-sm">
              Smarter protection for every payment
            </p>
            <h1 className="font-display text-4xl font-bold leading-tight tracking-tight text-ink-900 sm:text-5xl text-balance">
              Stay ahead of fraud—without the overwhelm
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-slate-600">
              AIFIDE helps financial teams catch suspicious activity quickly, understand what happened in words everyone
              can follow, and keep legitimate customers moving smoothly.
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/register"
                className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-brand-500 to-mint-500 px-8 py-3.5 text-base font-semibold text-white shadow-lg shadow-brand-500/30 transition hover:scale-[1.02] hover:shadow-xl"
              >
                Create free account
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center rounded-full border-2 border-slate-200 bg-white px-8 py-3.5 text-base font-semibold text-slate-700 transition hover:border-brand-300 hover:text-brand-700"
              >
                I already have an account
              </Link>
            </div>
            <p className="mt-6 text-sm text-slate-500">No credit card required to explore the workspace.</p>
          </div>
        </section>

        <section id="features" className="border-y border-slate-200/80 bg-white/60 px-4 py-20">
          <div className="mx-auto max-w-6xl">
            <h2 className="text-center font-display text-3xl font-bold text-ink-900">What AIFIDE does for you</h2>
            <p className="mx-auto mt-3 max-w-2xl text-center text-slate-600">
              Everything is designed around people who protect money and trust—clear priorities, less noise, faster
              decisions.
            </p>
            <div className="mt-14 grid gap-6 sm:grid-cols-2">
              {features.map((f) => (
                <div
                  key={f.title}
                  className={`rounded-2xl border border-slate-100 bg-gradient-to-br ${f.tint} p-6 shadow-card transition hover:-translate-y-0.5`}
                >
                  <span className="text-3xl" aria-hidden>
                    {f.icon}
                  </span>
                  <h3 className="mt-4 font-display text-xl font-semibold text-ink-900">{f.title}</h3>
                  <p className="mt-2 leading-relaxed text-slate-600">{f.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="how" className="px-4 py-20">
          <div className="mx-auto max-w-6xl">
            <h2 className="text-center font-display text-3xl font-bold text-ink-900">How you’ll use it</h2>
            <p className="mx-auto mt-3 max-w-xl text-center text-slate-600">Three simple steps from hello to your first review.</p>
            <ol className="mx-auto mt-14 grid max-w-4xl gap-8 md:grid-cols-3">
              {steps.map((s) => (
                <li
                  key={s.step}
                  className="relative rounded-2xl border border-slate-200/90 bg-white p-6 text-center shadow-soft"
                >
                  <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-600 text-lg font-bold text-white">
                    {s.step}
                  </span>
                  <h3 className="mt-4 font-display text-lg font-semibold text-ink-900">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="px-4 pb-24">
          <div className="mx-auto max-w-4xl rounded-3xl bg-gradient-to-r from-brand-500 via-violet-500 to-mint-500 p-[1px] shadow-xl">
            <div className="rounded-[22px] bg-white px-8 py-12 text-center sm:px-12">
              <h2 className="font-display text-2xl font-bold text-ink-900 sm:text-3xl">Ready to see your workspace?</h2>
              <p className="mx-auto mt-3 max-w-lg text-slate-600">
                Join in seconds, then explore your overview, try a sample check, and browse how alerts and cases come
                together.
              </p>
              <Link
                to="/register"
                className="mt-8 inline-flex rounded-full bg-gradient-to-r from-brand-500 to-brand-600 px-8 py-3.5 text-base font-semibold text-white shadow-lg transition hover:from-brand-600 hover:to-brand-700"
              >
                Get started free
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white/80 px-4 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-sm text-slate-500 sm:flex-row">
          <div className="flex items-center gap-2">
            <span className="font-display font-semibold text-ink-800">AIFIDE</span>
            <span>·</span>
            <span>Financial intelligence you can actually use</span>
          </div>
          <div className="flex gap-6">
            <Link to="/login" className="hover:text-brand-600">
              Sign in
            </Link>
            <Link to="/register" className="hover:text-brand-600">
              Register
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
