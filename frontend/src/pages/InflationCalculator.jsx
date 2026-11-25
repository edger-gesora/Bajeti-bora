import { useEffect, useMemo, useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceDot,
} from "recharts";
import { useAuth } from "../context/AuthContext";
import useFetch from "../hooks/useFetch";
import { apiGet, getInflation } from "../services/api";

const kes = new Intl.NumberFormat("en-KE");
const ksh = (n) => `KSh ${kes.format(Math.round(Number(n) || 0))}`;
const CURRENT_YEAR = String(new Date().getFullYear());

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-green-600";

export default function InflationCalculator() {
  const { isLoggedIn, user } = useAuth();
  const { data, loading, error } = useFetch(getInflation);

  const [year, setYear] = useState("");
  const [customRate, setCustomRate] = useState(null);
  const [source, setSource] = useState(null);
  const [budgetName, setBudgetName] = useState("");
  const [customAmount, setCustomAmount] = useState("");
  const [horizon, setHorizon] = useState("1");
  const [budgetItems, setBudgetItems] = useState([]);
  const [chartRange, setChartRange] = useState("10");

  useEffect(() => {
    if (!isLoggedIn) return undefined;
    const controller = new AbortController();
    apiGet("/budget", controller.signal)
      .then((budget) => {
        const categories = Array.isArray(budget?.categories) ? budget.categories : [];
        setBudgetItems(
          categories
            .map((c) => ({
              name: c.category,
              amount: Number(c.user_amount ?? c.suggested_amount ?? 0),
            }))
            .filter((c) => c.amount > 0)
        );
      })
      .catch(() => setBudgetItems([]));
    return () => controller.abort();
  }, [isLoggedIn]);

  // Include current year (2026) using the latest World Bank annual rate as baseline if not yet published
  const rows = useMemo(() => {
    const raw = Array.isArray(data) ? [...data] : [];
    if (raw.length > 0 && !raw.some((r) => r.date === CURRENT_YEAR)) {
      const latest = raw[raw.length - 1];
      raw.push({
        date: CURRENT_YEAR,
        value: latest.value,
        isEstimate: true,
        basedOnYear: latest.date,
      });
    }
    return raw;
  }, [data]);

  const years = useMemo(() => [...rows].reverse(), [rows]);

  const chartData = useMemo(() => {
    const formatted = rows
      .filter((r) => !r.isEstimate)
      .map((r) => ({
        year: r.date,
        rate: Number(Number(r.value).toFixed(2)),
      }));
    if (chartRange === "10") return formatted.slice(-10);
    if (chartRange === "20") return formatted.slice(-20);
    return formatted;
  }, [rows, chartRange]);

  const highestInChart = useMemo(() => {
    if (!chartData.length) return null;
    return chartData.reduce((a, b) => (b.rate > a.rate ? b : a));
  }, [chartData]);

  const selectedYear = year || years[0]?.date || "";
  const selectedRow = rows.find((r) => r.date === selectedYear);
  const yearRate = selectedRow?.value;
  const rateInput =
    customRate !== null
      ? customRate
      : yearRate != null
      ? Number(yearRate).toFixed(2)
      : "";
  const rate = rateInput === "" ? NaN : Number(rateInput);
  const rateValid = Number.isFinite(rate) && rate > -100;

  const selectedPoint = chartData.find((d) => d.year === selectedYear);

  const salary = Number(user?.income_amount) || 0;
  const effectiveSource = source ?? (isLoggedIn && salary > 0 ? "salary" : "custom");
  const chosenBudget = budgetName || budgetItems[0]?.name || "";

  let amount = 0;
  if (effectiveSource === "salary") amount = salary;
  else if (effectiveSource === "budget") {
    amount = Number(budgetItems.find((b) => b.name === chosenBudget)?.amount) || 0;
  } else amount = Number(customAmount) || 0;

  const years_ = Math.max(1, Math.min(30, Math.round(Number(horizon)) || 1));
  const factor = rateValid ? Math.pow(1 + rate / 100, years_) : NaN;
  const futureCost = amount * factor;
  const buyingPower = amount / factor;
  const lost = amount - buyingPower;

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-8">
        <p className="text-sm font-semibold text-green-700">INFLATION &amp; TRENDS</p>
        <h1 className="text-3xl font-extrabold">Inflation calculator &amp; trends</h1>
        <p className="mt-2 text-gray-500">
          See how rising prices change what your shillings can buy and explore
          Kenya&apos;s historical inflation from the World Bank.
        </p>
      </div>

      {loading && !data && (
        <p className="rounded-2xl border border-gray-100 bg-white p-8 text-center text-gray-500">
          Loading inflation data...
        </p>
      )}

      {error && !loading && (
        <p role="alert" className="rounded-2xl border border-red-100 bg-red-50 p-6 text-center text-sm text-red-700">
          Could not load inflation data: {error}. The World Bank service may be busy, so try again soon.
        </p>
      )}

      {rows.length > 0 && (
        <>
          <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-bold text-gray-900">Calculate buying power</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-sm font-semibold">Year</span>
                <select
                  value={selectedYear}
                  onChange={(e) => {
                    setYear(e.target.value);
                    setCustomRate(null);
                  }}
                  className={inputClass}
                >
                  {years.map((r) => (
                    <option key={r.date} value={r.date}>
                      {r.isEstimate ? `${r.date} (Current year est.)` : r.date}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="mb-1 block text-sm font-semibold">
                  Inflation rate (%)
                  {customRate !== null && (
                    <button
                      type="button"
                      onClick={() => setCustomRate(null)}
                      className="ml-2 text-xs font-semibold text-green-700 hover:underline"
                    >
                      Reset to {selectedYear} rate
                    </button>
                  )}
                </span>
                <input
                  type="number"
                  step="0.01"
                  value={rateInput}
                  onChange={(e) => setCustomRate(e.target.value)}
                  className={inputClass}
                />
                <span className="mt-1 block text-xs text-gray-400">
                  {selectedRow?.isEstimate
                    ? `Using ${selectedRow.basedOnYear} World Bank rate (${Number(yearRate).toFixed(2)}%) as ${selectedYear} baseline. You can change it.`
                    : `Filled in from ${selectedYear}. You can change it.`}
                </span>
              </label>

              <label className="block">
                <span className="mb-1 block text-sm font-semibold">Amount to use</span>
                <select
                  value={effectiveSource}
                  onChange={(e) => setSource(e.target.value)}
                  className={inputClass}
                >
                  {isLoggedIn && salary > 0 && <option value="salary">My salary</option>}
                  {budgetItems.length > 0 && <option value="budget">A budget item</option>}
                  <option value="custom">Type an amount</option>
                </select>
              </label>

              {effectiveSource === "salary" && (
                <div className="block">
                  <span className="mb-1 block text-sm font-semibold">Your salary</span>
                  <p className="rounded-xl bg-green-50 px-4 py-3 text-sm font-bold text-green-800">
                    {ksh(salary)} {user?.income_frequency ? `(${user.income_frequency})` : ""}
                  </p>
                </div>
              )}

              {effectiveSource === "budget" && (
                <label className="block">
                  <span className="mb-1 block text-sm font-semibold">Budget item</span>
                  <select
                    value={chosenBudget}
                    onChange={(e) => setBudgetName(e.target.value)}
                    className={inputClass}
                  >
                    {budgetItems.map((b) => (
                      <option key={b.name} value={b.name}>
                        {b.name} — {ksh(b.amount)}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              {effectiveSource === "custom" && (
                <label className="block">
                  <span className="mb-1 block text-sm font-semibold">Amount (KSh)</span>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={customAmount}
                    onChange={(e) => setCustomAmount(e.target.value)}
                    className={inputClass}
                    placeholder="e.g. 25000"
                  />
                </label>
              )}

              <label className="block">
                <span className="mb-1 block text-sm font-semibold">If this rate continues for (years)</span>
                <input
                  type="number"
                  min="1"
                  max="30"
                  step="1"
                  value={horizon}
                  onChange={(e) => setHorizon(e.target.value)}
                  className={inputClass}
                />
              </label>
            </div>
          </section>

          <section className="mt-6">
            {!rateValid ? (
              <p className="rounded-2xl bg-yellow-50 p-6 text-center text-sm text-yellow-800">
                No inflation figure for this year. Pick another year or type a rate.
              </p>
            ) : amount <= 0 ? (
              <p className="rounded-2xl bg-gray-50 p-6 text-center text-sm text-gray-500">
                Enter an amount to see the effect of inflation.
              </p>
            ) : (
              <>
                <p className="mb-4 text-sm text-gray-600">
                  {selectedRow?.isEstimate ? (
                    <>
                      Using <strong>{selectedRow.basedOnYear}&apos;s</strong>{" "}
                      <strong>{Number(yearRate ?? rate).toFixed(2)}%</strong> inflation rate as a{" "}
                      <strong>{selectedYear}</strong> baseline: if prices rise at{" "}
                      <strong>{rate.toFixed(2)}%</strong> a year for{" "}
                      <strong>
                        {years_} {years_ === 1 ? "year" : "years"}
                      </strong>
                      :
                    </>
                  ) : (
                    <>
                      Kenya&apos;s inflation in {selectedYear} was{" "}
                      <strong>{Number(yearRate ?? rate).toFixed(2)}%</strong>. If prices keep rising at{" "}
                      <strong>{rate.toFixed(2)}%</strong> a year for{" "}
                      <strong>
                        {years_} {years_ === 1 ? "year" : "years"}
                      </strong>
                      :
                    </>
                  )}
                </p>
                <div className="grid gap-5 sm:grid-cols-3">
                  <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                    <p className="text-sm text-gray-500">What costs {ksh(amount)} today will cost</p>
                    <h2 className="mt-1 text-2xl font-extrabold text-red-700">{ksh(futureCost)}</h2>
                  </div>
                  <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                    <p className="text-sm text-gray-500">Your {ksh(amount)} will only buy what this buys today</p>
                    <h2 className="mt-1 text-2xl font-extrabold text-green-700">{ksh(buyingPower)}</h2>
                  </div>
                  <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                    <p className="text-sm text-gray-500">Buying power lost</p>
                    <h2 className="mt-1 text-2xl font-extrabold text-yellow-800">{ksh(lost)}</h2>
                  </div>
                </div>
              </>
            )}
          </section>

          <section className="mt-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Kenya inflation trends</h2>
                <p className="text-sm text-gray-500">
                  How fast prices rose each year.{" "}
                  {highestInChart && (
                    <span>
                      Highest in this period: <strong>{highestInChart.year}</strong> (
                      {highestInChart.rate}%)
                    </span>
                  )}
                </p>
              </div>

              <div className="flex gap-2">
                {[
                  { id: "10", label: "10Y" },
                  { id: "20", label: "20Y" },
                  { id: "all", label: "All" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setChartRange(opt.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      chartRange === opt.id
                        ? "bg-green-700 text-white"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={chartData}
                  margin={{ top: 10, right: 16, left: 0, bottom: 0 }}
                  onClick={(e) => {
                    if (e?.activeLabel) {
                      setYear(String(e.activeLabel));
                      setCustomRate(null);
                    }
                  }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="year" tick={{ fontSize: 12 }} />
                  <YAxis tickFormatter={(value) => `${value}%`} tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(value) => [`${value}%`, "Inflation"]} />
                  <Line
                    type="monotone"
                    dataKey="rate"
                    stroke="#15803d"
                    strokeWidth={3}
                    dot={{ r: 3, fill: "#15803d" }}
                    activeDot={{ r: 6 }}
                  />
                  {selectedPoint && (
                    <ReferenceDot
                      x={selectedPoint.year}
                      y={selectedPoint.rate}
                      r={6}
                      fill="#b45309"
                      stroke="#fff"
                      strokeWidth={2}
                    />
                  )}
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-2 text-xs text-gray-400">
              Tip: Click any year on the chart to load its rate into the calculator above.
            </p>
          </section>

          <p className="mt-6 text-xs text-gray-400">
            Estimate for planning only, not financial advice. Inflation data: World Bank, Kenya.
          </p>
        </>
      )}
    </main>
  );
}