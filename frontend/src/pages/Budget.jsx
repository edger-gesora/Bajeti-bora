
import { useEffect, useMemo, useState } from "react";
import {
  getBudget,
  getBudgetSuggestion,
  getBudgetInsights,
  saveBudget,
} from "../services/api";

function currentMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function formatMoney(value) {
  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

function getMonthLabel(month) {
  if (!month) return "";
  const [year, monthNumber] = month.split("-");
  return new Date(Number(year), Number(monthNumber) - 1).toLocaleDateString(
    "en-KE",
    { month: "long", year: "numeric" }
  );
}

export default function Budget() {
  const [month, setMonth] = useState(currentMonth());
  const [income, setIncome] = useState("");
  const [categories, setCategories] = useState([]);
  const [insights, setInsights] = useState([]);
  const [topBurnCategory, setTopBurnCategory] = useState(null);
  const [burnPercentage, setBurnPercentage] = useState(0);
  const [recommendation, setRecommendation] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadBudget() {
      setLoading(true);
      setError("");
      setNotice("");
      setSaved(false);

      let suggestion = null;
      let existingBudget = null;

      try {
        try {
          suggestion = await getBudgetSuggestion(controller.signal);
        } catch (err) {
          if (err.name === "AbortError") return;
          console.error("Could not load budget suggestions:", err);
        }

        try {
          existingBudget = await getBudget(month, controller.signal);
        } catch (err) {
          if (err.name === "AbortError") return;

          // A 404 simply means the user has not saved a budget for this month.
          if (err.status !== 404) {
            console.error("Could not load saved budget:", err);
          }
        }

        if (controller.signal.aborted) return;

        if (existingBudget) {
          setIncome(String(existingBudget.income ?? ""));
          setCategories(
            (existingBudget.categories || []).map((item) => ({
              category: item.category,
              suggested_amount: Number(item.suggested_amount || 0),
              user_amount: Number(item.user_amount || 0),
            }))
          );
          setRecommendation(existingBudget.surplus_recommendation || null);
          setSaved(true);
        } else if (suggestion) {
          setIncome(String(suggestion.income ?? ""));
          setCategories(
            (suggestion.categories || []).map((item) => ({
              category: item.category,
              suggested_amount: Number(item.suggested_amount || 0),
              user_amount: Number(item.user_amount || 0),
            }))
          );
          setRecommendation(suggestion.surplus_recommendation || null);
        } else {
          setIncome("");
          setCategories([]);
          setRecommendation(null);
          setError(
            "We couldn't load your budget. Please check that your profile has valid income and try again."
          );
        }

        try {
          const insightData = await getBudgetInsights(
            month,
            controller.signal
          );

          if (controller.signal.aborted) return;

          setInsights(insightData.insights || []);
          setTopBurnCategory(insightData.top_burn_category || null);
          setBurnPercentage(
            Number(insightData.burn_percentage_of_income || 0)
          );
        } catch (err) {
          if (err.name === "AbortError") return;

          setInsights([]);
          setTopBurnCategory(null);
          setBurnPercentage(0);

          if (err.status === 400) {
            setNotice(
              "Spending insights are unavailable. Add valid income to your profile or save a budget first."
            );
          } else {
            console.error("Could not load budget insights:", err);
          }
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadBudget();

    return () => controller.abort();
  }, [month]);

  const totalAllocated = useMemo(
    () =>
      categories.reduce(
        (total, item) => total + (Number(item.user_amount) || 0),
        0
      ),
    [categories]
  );

  const remaining = (Number(income) || 0) - totalAllocated;
  const estimatedSavings = Math.max(0, remaining);
  const allocationPercentage =
    Number(income) > 0 ? (totalAllocated / Number(income)) * 100 : 0;

  function updateCategory(index, value) {
    setCategories((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index
          ? { ...item, user_amount: value === "" ? "" : Number(value) }
          : item
      )
    );
    setSaved(false);
  }

  async function handleSave(event) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!income || Number(income) <= 0) {
      setError("Please enter a valid monthly income.");
      return;
    }

    if (categories.length === 0) {
      setError("There are no budget categories to save.");
      return;
    }

    if (categories.some((item) => Number(item.user_amount) < 0)) {
      setError("Budget allocations cannot be negative.");
      return;
    }

    if (totalAllocated > Number(income)) {
      setError("Your allocations cannot exceed your monthly income.");
      return;
    }

    setSaving(true);

    try {
      const result = await saveBudget({
        month,
        income: Number(income),
        categories: categories.map((item) => ({
          category: item.category,
          user_amount: Number(item.user_amount) || 0,
        })),
      });

      setIncome(String(result.income ?? income));
      setCategories(
        (result.categories || categories).map((item) => ({
          category: item.category,
          suggested_amount: Number(item.suggested_amount || 0),
          user_amount: Number(item.user_amount || 0),
        }))
      );
      setRecommendation(result.surplus_recommendation || recommendation);
      setSaved(true);
      setNotice("Your monthly budget has been saved successfully.");
    } catch (err) {
      setError(err.message || "Unable to save your budget.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-lg font-semibold text-gray-600">
          Loading your monthly budget...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-green-700">
              Bajeti Bora
            </p>
            <h1 className="mt-1 text-3xl font-extrabold text-gray-900">
              Monthly Budget
            </h1>
            <p className="mt-2 text-gray-600">
              Plan your income, manage expenses and grow your savings.
            </p>
          </div>

          <div>
            <label
              htmlFor="budget-month"
              className="mb-1 block text-sm font-semibold text-gray-700"
            >
              Select month
            </label>
            <input
              id="budget-month"
              type="month"
              value={month}
              onChange={(event) => setMonth(event.target.value)}
              className="rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-800 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
            />
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {notice && (
          <div
            role="status"
            className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800"
          >
            {notice}
          </div>
        )}

        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-gray-500">Monthly income</p>
            <p className="mt-2 text-2xl font-extrabold text-gray-900">
              {formatMoney(income)}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-gray-500">Total allocated</p>
            <p className="mt-2 text-2xl font-extrabold text-gray-900">
              {formatMoney(totalAllocated)}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-gray-500">Estimated savings</p>
            <p className="mt-2 text-2xl font-extrabold text-green-700">
              {formatMoney(estimatedSavings)}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-gray-500">Remaining income</p>
            <p
              className={`mt-2 text-2xl font-extrabold ${
                remaining < 0 ? "text-red-600" : "text-gray-900"
              }`}
            >
              {formatMoney(remaining)}
            </p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <section className="rounded-2xl bg-white p-6 shadow-sm lg:col-span-2">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Budget allocations
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Adjust the suggested amounts to suit your needs.
                </p>
              </div>

              {saved && (
                <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-800">
                  Saved
                </span>
              )}
            </div>

            <form onSubmit={handleSave}>
              <div className="mb-6">
                <label
                  htmlFor="monthly-income"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Monthly income (KSh)
                </label>
                <input
                  id="monthly-income"
                  type="number"
                  min="1"
                  step="1"
                  value={income}
                  onChange={(event) => {
                    setIncome(event.target.value);
                    setSaved(false);
                  }}
                  required
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />
              </div>

              <div className="space-y-5">
                {categories.map((item, index) => (
                  <div
                    key={item.category}
                    className="rounded-xl border border-gray-200 p-4"
                  >
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-bold text-gray-800">
                        {item.category}
                      </h3>
                      <span className="text-xs text-gray-500">
                        Suggested: {formatMoney(item.suggested_amount)}
                      </span>
                    </div>

                    <label
                      htmlFor={`category-${index}`}
                      className="mb-2 block text-sm text-gray-600"
                    >
                      Your allocation (KSh)
                    </label>
                    <input
                      id={`category-${index}`}
                      type="number"
                      min="0"
                      step="1"
                      value={item.user_amount}
                      onChange={(event) =>
                        updateCategory(index, event.target.value)
                      }
                      className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                    />
                  </div>
                ))}
              </div>

              <div className="mt-6">
                <div className="mb-2 flex justify-between text-sm font-semibold text-gray-600">
                  <span>Income allocated</span>
                  <span>{Math.round(allocationPercentage)}%</span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className={`h-full rounded-full transition-all ${
                      allocationPercentage > 100 ? "bg-red-500" : "bg-green-600"
                    }`}
                    style={{
                      width: `${Math.min(allocationPercentage, 100)}%`,
                    }}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saving || categories.length === 0}
                className="mt-6 w-full rounded-xl bg-green-700 px-5 py-3 font-bold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? "Saving budget..." : "Save monthly budget"}
              </button>
            </form>
          </section>

          <div className="space-y-6">
            <section className="rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900">
                Savings recommendation
              </h2>

              {recommendation ? (
                <div className="mt-4 space-y-4">
                  <p className="text-sm leading-6 text-gray-600">
                    {recommendation.reason ||
                      "Here is a suggested way to use your remaining income."}
                  </p>

                  {recommendation.recommended_debt_payment !== undefined && (
                    <div className="rounded-xl bg-blue-50 p-4">
                      <p className="text-sm text-blue-700">
                        Recommended debt payment
                      </p>
                      <p className="mt-1 text-xl font-extrabold text-blue-900">
                        {formatMoney(
                          recommendation.recommended_debt_payment
                        )}
                      </p>
                    </div>
                  )}

                  {recommendation.recommended_emergency_savings !==
                    undefined && (
                    <div className="rounded-xl bg-green-50 p-4">
                      <p className="text-sm text-green-700">
                        Emergency savings
                      </p>
                      <p className="mt-1 text-xl font-extrabold text-green-900">
                        {formatMoney(
                          recommendation.recommended_emergency_savings
                        )}
                      </p>
                    </div>
                  )}

                  {recommendation.strategy === "no_surplus" && (
                    <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
                      Your current allocations use all your income. Review them
                      if you want to create room for savings.
                    </p>
                  )}
                </div>
              ) : (
                <p className="mt-3 text-sm text-gray-500">
                  Save a budget to see your savings recommendations.
                </p>
              )}
            </section>

            <section className="rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900">
                Spending insights
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Based on your recorded expenses for {getMonthLabel(month)}.
              </p>

              {topBurnCategory ? (
                <div className="mt-4 rounded-xl bg-amber-50 p-4">
                  <p className="text-sm text-amber-800">
                    Highest spending category
                  </p>
                  <p className="mt-1 font-bold text-amber-950">
                    {topBurnCategory}
                  </p>
                  <p className="mt-2 text-2xl font-extrabold text-amber-900">
                    {burnPercentage.toFixed(2)}%
                  </p>
                  <p className="text-xs text-amber-800">
                    of your monthly income
                  </p>
                </div>
              ) : (
                <p className="mt-4 rounded-xl bg-gray-50 p-4 text-sm text-gray-600">
                  No spending records found for this month yet.
                </p>
              )}

              <div className="mt-4 space-y-4">
                {insights.map((item) => (
                  <div
                    key={item.id}
                    className="border-t border-gray-100 pt-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-semibold text-gray-800">
                        {item.title}
                      </h3>
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-bold ${
                          item.severity === "high"
                            ? "bg-red-100 text-red-700"
                            : item.severity === "medium"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-green-100 text-green-700"
                        }`}
                      >
                        {item.severity}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-gray-600">
                      {item.message}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
