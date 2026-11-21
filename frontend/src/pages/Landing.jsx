import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { PublicHeader, PublicFooter } from "../components/PublicLayout";

const CYCLE = [
  "Salary runs out early",
  "Borrow to cope",
  "Fees eat the next pay",
  "No savings left",
];

const FEATURES = [
  {
    icon: "💰",
    title: "See where your money goes",
    text: "Record income and spending, then watch simple totals and category breakdowns on one screen.",
  },
  {
    icon: "🛒",
    title: "Find lower prices",
    text: "Compare staple prices across supermarkets before you shop, so you buy where it costs least.",
  },
  {
    icon: "📉",
    title: "Keep debt under control",
    text: "List what you owe, track what is left to pay, and plan which debt to clear first.",
  },
  {
    icon: "🏦",
    title: "Build an emergency cushion",
    text: "Set a small savings goal and grow it, so one shock does not push you into borrowing.",
  },
  {
    icon: "📈",
    title: "Understand inflation",
    text: "Use the inflation calculator and trends to see how rising prices change what your shillings can buy.",
  },
  {
    icon: "🔒",
    title: "Private and honest",
    text: "We never ask for your M-Pesa PIN, card details or passwords. Every figure is an estimate, not financial advice.",
  },
];

const STEPS = [
  {
    n: "1",
    title: "Create a free account",
    text: "It takes under a minute. Add your income if you like.",
  },
  {
    n: "2",
    title: "Add your money moves",
    text: "Log what comes in and what goes out, plus your debts and savings goals.",
  },
  {
    n: "3",
    title: "Act on what you see",
    text: "Spot where the month goes, find cheaper prices and set aside a cushion.",
  },
];

const WHO = [
  "Teachers and nurses",
  "Boda boda riders",
  "Mama mboga and traders",
  "Fundis and freelancers",
  "First-time earners",
  "Families on tight budgets",
];

export default function Landing() {
  const { isLoggedIn } = useAuth();

  return (
    <div className="min-h-screen bg-white text-gray-900">
      <PublicHeader />

      <main>
        {/* HERO */}
        <section className="relative overflow-hidden bg-green-900 text-white">
          <div className="relative z-10 mx-auto max-w-6xl px-5 py-20 lg:py-28">
            <p className="mb-5 inline-block rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-green-100">
              PERSONAL FINANCE FOR KENYA
            </p>

            <h1 className="max-w-3xl text-4xl font-extrabold leading-tight md:text-6xl">
              Make every shilling of your salary work harder.
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-relaxed text-green-100 md:text-lg">
              Bajeti Bora helps you plan your month, find lower prices, keep
              borrowing fees in check and build a first emergency cushion, all
              in one simple place.
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              {isLoggedIn ? (
                <Link
                  to="/my-dashboard"
                  className="rounded-xl bg-white px-7 py-3.5 font-bold text-green-800 transition hover:bg-green-50"
                >
                  Go to my budget
                </Link>
              ) : (
                <>
                  <Link
                    to="/signup"
                    className="rounded-xl bg-white px-7 py-3.5 font-bold text-green-800 transition hover:bg-green-50"
                  >
                    Create free account
                  </Link>
                  <Link
                    to="/login"
                    className="rounded-xl border border-white/40 px-7 py-3.5 font-bold text-white transition hover:bg-white/10"
                  >
                    Log in
                  </Link>
                </>
              )}
              <Link
                to="/home"
                className="rounded-xl px-5 py-3.5 font-semibold text-green-100 transition hover:text-white"
              >
                Explore prices →
              </Link>
            </div>
          </div>

          <div className="pointer-events-none absolute -right-16 -top-16 hidden h-96 w-96 rounded-full border-[40px] border-white/10 lg:block" />
          <div className="pointer-events-none absolute -bottom-40 right-40 hidden h-96 w-96 rounded-full border-[40px] border-white/10 lg:block" />
        </section>

        {/* THE PROBLEM */}
        <section className="mx-auto max-w-6xl px-5 py-16 lg:py-20">
          <div className="mx-auto max-w-3xl text-center">
            <p className="mb-2 text-sm font-semibold text-green-700">THE PROBLEM</p>
            <h2 className="text-3xl font-extrabold">
              Many people work hard and still end the month short
            </h2>
            <p className="mt-4 leading-relaxed text-gray-600">
              Food, fuel, electricity, rent and school fees take a growing share
              of income, while pay has not kept up. Small loan fees add up
              unnoticed, and with no savings the next emergency repeats the cycle.
            </p>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            {CYCLE.map((step, index) => (
              <div key={step} className="flex items-center gap-3">
                <span className="rounded-full border border-red-100 bg-red-50 px-5 py-2.5 text-sm font-semibold text-red-700">
                  {step}
                </span>
                {index < CYCLE.length - 1 && <span className="text-gray-300">→</span>}
              </div>
            ))}
            <span className="text-sm font-semibold text-gray-500">… and it repeats</span>
          </div>
        </section>

        {/* FEATURES */}
        <section className="bg-gray-50 py-16 lg:py-20">
          <div className="mx-auto max-w-6xl px-5">
            <div className="mx-auto max-w-2xl text-center">
              <p className="mb-2 text-sm font-semibold text-green-700">WHAT YOU GET</p>
              <h2 className="text-3xl font-extrabold">
                Simple tools that break the cycle
              </h2>
            </div>

            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((feature) => (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-2xl">
                    {feature.icon}
                  </div>
                  <h3 className="text-lg font-bold">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-gray-600">
                    {feature.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="mx-auto max-w-6xl px-5 py-16 lg:py-20">
          <div className="mx-auto max-w-2xl text-center">
            <p className="mb-2 text-sm font-semibold text-green-700">HOW IT WORKS</p>
            <h2 className="text-3xl font-extrabold">Up and running in three steps</h2>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {STEPS.map((step) => (
              <div key={step.n} className="text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-700 text-xl font-extrabold text-white">
                  {step.n}
                </div>
                <h3 className="text-lg font-bold">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">{step.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* WHO IT IS FOR */}
        <section className="bg-green-50 py-14">
          <div className="mx-auto max-w-6xl px-5 text-center">
            <h2 className="text-2xl font-extrabold">Built for people like you</h2>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {WHO.map((person) => (
                <span
                  key={person}
                  className="rounded-full border border-green-200 bg-white px-5 py-2 text-sm font-semibold text-green-800"
                >
                  {person}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* FINAL CALL TO ACTION */}
        <section className="mx-auto max-w-6xl px-5 py-16 lg:py-20">
          <div className="rounded-3xl bg-green-700 px-6 py-14 text-center text-white">
            <h2 className="text-3xl font-extrabold">Start planning your month today</h2>
            <p className="mx-auto mt-3 max-w-xl text-green-100">
              Join Bajeti Bora and see exactly where every shilling goes.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                to={isLoggedIn ? "/my-dashboard" : "/signup"}
                className="rounded-xl bg-white px-7 py-3.5 font-bold text-green-800 transition hover:bg-green-50"
              >
                {isLoggedIn ? "Go to my budget" : "Create free account"}
              </Link>
              <Link
                to="/about"
                className="rounded-xl border border-white/40 px-7 py-3.5 font-bold text-white transition hover:bg-white/10"
              >
                Learn more
              </Link>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}