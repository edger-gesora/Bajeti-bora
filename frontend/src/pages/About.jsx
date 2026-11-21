import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { PublicHeader, PublicFooter } from "../components/PublicLayout";

// Edit names and roles here so they match your team.
const TEAM = [
  { name: "Mohamed", role: "Backend and database lead" },
  { name: "Jefferson", role: "Authentication and dashboard" },
  { name: "Yakin", role: "Products dashboard, trends and savings" },
  { name: "Abdi", role: "Debts and navigation" },
  { name: "Edgar Moringa", role: "Price form and testing" },
];

const PROBLEMS = [
  {
    title: "Salary vanishes early",
    text: "Rent, school fees and loan repayments take most of the pay, and the rest goes unplanned.",
  },
  {
    title: "Mobile-loan debt cycles",
    text: "Small, frequent loans with fees that add up unnoticed.",
  },
  {
    title: "Overpaying for essentials",
    text: "The same item can cost very different amounts in different shops and towns.",
  },
  {
    title: "Irregular income",
    text: "Budgets built for fixed pay fail in lean weeks.",
  },
  {
    title: "High energy and cooking costs",
    text: "Wasteful appliances and expensive fuel choices push bills up.",
  },
  {
    title: "Emergencies wipe out savings",
    text: "With no cushion, one shock forces borrowing and undoes months of progress.",
  },
];

const PRINCIPLES = [
  {
    icon: "🎯",
    title: "Honest estimates",
    text: "Every figure is labelled as an estimate and planning guidance, never professional financial advice.",
  },
  {
    icon: "🔒",
    title: "Private by default",
    text: "Your data is yours. We never ask for M-Pesa PINs, card details or passwords.",
  },
  {
    icon: "🤝",
    title: "No loan pushing",
    text: "We want to help you avoid expensive borrowing, not sell you more of it.",
  },
];

export default function About() {
  const { isLoggedIn } = useAuth();

  return (
    <div className="min-h-screen bg-white text-gray-900">
      <PublicHeader />

      <main>
        {/* INTRO */}
        <section className="bg-green-900 text-white">
          <div className="mx-auto max-w-4xl px-5 py-16 text-center lg:py-20">
            <p className="mb-3 text-sm font-semibold tracking-wide text-green-200">
              ABOUT BAJETI BORA
            </p>
            <h1 className="text-4xl font-extrabold leading-tight md:text-5xl">
              Make every shilling of your salary work harder
            </h1>
            <p className="mx-auto mt-6 max-w-2xl leading-relaxed text-green-100">
              Bajeti Bora is a mobile-friendly web app that helps Kenyan salary
              earners, casual workers and small-income households plan their
              money, find lower prices, cut recurring costs and build a safety
              cushion.
            </p>
          </div>
        </section>

        {/* MISSION */}
        <section className="mx-auto max-w-4xl px-5 py-16">
          <h2 className="text-2xl font-extrabold">Why we built it</h2>
          <p className="mt-4 leading-relaxed text-gray-600">
            The cost of living has risen sharply, and many people who work hard
            still end the month short. The cause is not only low income. It is
            also a lack of simple, trustworthy tools for planning money,
            comparing prices and avoiding expensive borrowing. Most budgeting
            apps are built for fixed salaries and ignore how people really earn
            and spend, through M-Pesa, cash, casual work and chamas.
          </p>
          <p className="mt-4 leading-relaxed text-gray-600">
            Bajeti Bora is our answer: an affordable, easy-to-use tool that
            works for the way Kenyans actually live and earn.
          </p>
        </section>

        {/* SIX PROBLEMS */}
        <section className="bg-gray-50 py-16">
          <div className="mx-auto max-w-6xl px-5">
            <div className="mx-auto max-w-2xl text-center">
              <p className="mb-2 text-sm font-semibold text-green-700">THE PROBLEM</p>
              <h2 className="text-3xl font-extrabold">Six linked problems drain household money</h2>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {PROBLEMS.map((problem, index) => (
                <div
                  key={problem.title}
                  className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
                >
                  <span className="mb-3 flex h-9 w-9 items-center justify-center rounded-full bg-green-100 text-sm font-extrabold text-green-800">
                    {index + 1}
                  </span>
                  <h3 className="font-bold">{problem.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-gray-600">{problem.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* PRINCIPLES */}
        <section className="mx-auto max-w-6xl px-5 py-16">
          <div className="mx-auto max-w-2xl text-center">
            <p className="mb-2 text-sm font-semibold text-green-700">WHAT WE STAND FOR</p>
            <h2 className="text-3xl font-extrabold">Numbers you can trust</h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {PRINCIPLES.map((item) => (
              <div key={item.title} className="rounded-2xl bg-green-50 p-6 text-center">
                <div className="mb-3 text-3xl">{item.icon}</div>
                <h3 className="font-bold">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">{item.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* TEAM */}
        <section className="bg-gray-50 py-16">
          <div className="mx-auto max-w-6xl px-5">
            <div className="mx-auto max-w-2xl text-center">
              <p className="mb-2 text-sm font-semibold text-green-700">THE TEAM</p>
              <h2 className="text-3xl font-extrabold">Built by students, for everyday earners</h2>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
              {TEAM.map((person) => (
                <div
                  key={person.name}
                  className="rounded-2xl border border-gray-100 bg-white p-5 text-center shadow-sm"
                >
                  <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-green-700 text-xl font-extrabold text-white">
                    {person.name[0]}
                  </div>
                  <p className="font-bold">{person.name}</p>
                  <p className="mt-1 text-xs text-gray-500">{person.role}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CALL TO ACTION */}
        <section className="mx-auto max-w-4xl px-5 py-16 text-center">
          <h2 className="text-3xl font-extrabold">Ready to take control of your month?</h2>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to={isLoggedIn ? "/my-dashboard" : "/signup"}
              className="rounded-xl bg-green-700 px-7 py-3.5 font-bold text-white transition hover:bg-green-900"
            >
              {isLoggedIn ? "Go to my budget" : "Create free account"}
            </Link>
            <Link
              to="/"
              className="rounded-xl border border-gray-200 px-7 py-3.5 font-bold text-gray-700 transition hover:border-green-600 hover:text-green-700"
            >
              Back to home
            </Link>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}