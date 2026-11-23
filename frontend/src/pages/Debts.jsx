import { useCallback, useEffect, useState } from "react";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";

const API_BASE_URL =
  import.meta.env.VITE_BACKEND_URL ||
  "https://bajeti-bora-api-production.up.railway.app/api";

const formatMoney = (amount) =>
  `KSh ${Number(amount || 0).toLocaleString("en-KE")}`;

export default function Debts() {
  const [debts, setDebts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  const fetchDebts = useCallback(async (signal) => {
    const token = localStorage.getItem("access_token");

    if (!token) {
      throw new Error("Authentication required. Please log in first.");
    }

    const response = await fetch(`${API_BASE_URL}/debts`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      signal,
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        result.msg || result.error || `Request failed (${response.status})`
      );
    }

    if (!Array.isArray(result.items)) {
      throw new Error("Unexpected response from the debts API.");
    }

    setDebts(result.items);
    setTotal(result.total ?? result.items.length);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadDebts() {
      try {
        setLoading(true);
        setError("");
        await fetchDebts(controller.signal);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadDebts();

    return () => controller.abort();
  }, [fetchDebts, retry]);

  if (loading) {
    return <Loader message="Loading your debts..." />;
  }

  if (error) {
    return (
      <main className="mx-auto max-w-7xl px-5 py-8 lg:px-8">
        <h1 className="mb-6 text-3xl font-extrabold">My Debts</h1>
        <ErrorMessage
          message={error}
          onRetry={() => setRetry((previous) => previous + 1)}
        />
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-5 py-8 lg:px-8">
      <section className="mb-8">
        <p className="mb-2 text-sm font-semibold text-green-700">
          DEBT MANAGEMENT
        </p>
        <h1 className="text-3xl font-extrabold">My Debts</h1>
        <p className="mt-2 text-gray-500">
          Track what you owe and monitor your remaining balances.
        </p>
      </section>

      <section className="mb-8 grid gap-5 sm:grid-cols-2">
        <article className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <p className="text-sm text-gray-500">Total debt records</p>
          <h2 className="mt-2 text-3xl font-extrabold">{total}</h2>
        </article>

        <article className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <p className="text-sm text-gray-500">Outstanding balance</p>
          <h2 className="mt-2 text-3xl font-extrabold text-green-700">
            {formatMoney(
              debts.reduce(
                (sum, debt) => sum + Number(debt.remaining_amount || 0),
                0
              )
            )}
          </h2>
        </article>
      </section>

      <section>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-bold">Your debt records</h2>
          <button
            type="button"
            onClick={() => setRetry((previous) => previous + 1)}
            className="rounded-lg border border-green-700 px-4 py-2 text-sm font-semibold text-green-700 hover:bg-green-50"
          >
            Refresh
          </button>
        </div>

        {debts.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center">
            <p className="text-4xl">💰</p>
            <h3 className="mt-3 font-bold">No debts found</h3>
            <p className="mt-2 text-sm text-gray-500">
              Your debt records will appear here when available.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {debts.map((debt) => (
              <article
                key={debt.id}
                className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold">{debt.title}</h3>
                    <p className="mt-1 text-sm text-gray-500">
                      {debt.creditor}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      debt.status === "paid"
                        ? "bg-green-100 text-green-700"
                        : "bg-yellow-100 text-yellow-800"
                    }`}
                  >
                    {debt.status}
                  </span>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-500">Original amount</p>
                    <p className="mt-1 font-bold">
                      {formatMoney(debt.amount)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Amount paid</p>
                    <p className="mt-1 font-bold">
                      {formatMoney(debt.amount_paid)}
                    </p>
                  </div>

                  <div className="col-span-2 rounded-xl bg-green-50 p-4">
                    <p className="text-sm text-gray-600">
                      Remaining balance
                    </p>
                    <p className="mt-1 text-2xl font-extrabold text-green-800">
                      {formatMoney(debt.remaining_amount)}
                    </p>
                  </div>
                </div>

                <div className="mt-4 border-t border-gray-100 pt-4">
                  <p className="text-xs text-gray-500">
                    Due date: {debt.due_date || "Not specified"}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Type: {debt.creditor_type}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
