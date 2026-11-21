import { useAuth } from "../context/AuthContext";
import useFetch from "../hooks/useFetch";
import { getDashboard } from "../services/api";

const kes = new Intl.NumberFormat("en-KE");
const formatKsh = (amount) => `KSh ${kes.format(Number(amount) || 0)}`;

const CARDS = [
  { key: "total_income", label: "Total income", icon: "💰", box: "bg-green-100", text: "text-green-700" },
  { key: "total_expenses", label: "Total expenses", icon: "🧾", box: "bg-red-100", text: "text-red-700" },
  { key: "total_debt", label: "Remaining debt", icon: "📉", box: "bg-yellow-100", text: "text-yellow-800" },
  { key: "total_savings", label: "Total savings", icon: "🏦", box: "bg-blue-100", text: "text-blue-700" },
];

export default function MyDashboard() {
  const { user, logout } = useAuth();
  const { data, loading, error } = useFetch(getDashboard);

  const categories = data?.expenses_by_category ?? [];
  const biggest = Math.max(1, ...categories.map((c) => Number(c.total) || 0));
  const firstName = user?.name?.split(" ")[0] || "there";

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-green-700">MY BUDGET</p>
          <h1 className="text-3xl font-extrabold">Hello, {firstName}</h1>
          <p className="mt-1 text-sm text-gray-500">
            Here is where your money stands right now.
          </p>
        </div>

        <button
          onClick={logout}
          className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-600 transition hover:border-red-300 hover:text-red-600"
        >
          Log out
        </button>
      </div>

      {loading && (
        <p className="rounded-2xl border border-gray-100 bg-white p-8 text-center text-gray-500">
          Loading your summary...
        </p>
      )}

      {error && !loading && (
        <p
          role="alert"
          className="rounded-2xl border border-red-100 bg-red-50 p-6 text-center text-sm text-red-700"
        >
          Could not load your dashboard: {error}
        </p>
      )}

      {data && (
        <>
          <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CARDS.map((card) => (
              <div
                key={card.key}
                className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
              >
                <div
                  className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl text-xl ${card.box}`}
                >
                  {card.icon}
                </div>
                <p className="text-sm text-gray-500">{card.label}</p>
                <h2 className={`mt-1 text-2xl font-extrabold ${card.text}`}>
                  {formatKsh(data[card.key])}
                </h2>
              </div>
            ))}
          </section>

          <section className="mt-10 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold">Where your money goes</h2>

            {categories.length === 0 ? (
              <p className="mt-3 text-sm text-gray-500">
                No expenses recorded yet. Add a transaction and it will show up here.
              </p>
            ) : (
              <ul className="mt-5 space-y-4">
                {categories.map((item) => (
                  <li key={item.category}>
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <span className="font-semibold">{item.category}</span>
                      <span className="text-gray-600">{formatKsh(item.total)}</span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-gray-100">
                      <div
                        className="h-full rounded-full bg-green-600"
                        style={{ width: `${((Number(item.total) || 0) / biggest) * 100}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </main>
  );
}