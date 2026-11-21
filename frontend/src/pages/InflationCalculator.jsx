import { useState } from "react";
import ErrorMessage from "../components/ErrorMessage";

function formatKsh(value) {
  return (
    "KSh " +
    new Intl.NumberFormat("en-KE", { maximumFractionDigits: 0 }).format(value)
  );
}

function InflationCalculator() {
  const [amount, setAmount] = useState("");
  const [rate, setRate] = useState("");
  const [years, setYears] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();

    const amountNum = Number(amount);
    const rateNum = Number(rate);
    const yearsNum = Number(years);

    const isValid =
      amount !== "" &&
      rate !== "" &&
      years !== "" &&
      amountNum > 0 &&
      rateNum > 0 &&
      yearsNum > 0;

    if (!isValid) {
      setResult(null);
      setError("Please fill in all three fields with positive numbers.");
      return;
    }

    const growth = Math.pow(1 + rateNum / 100, yearsNum);

    setError("");
    setResult({
      amount: amountNum,
      years: yearsNum,
      futureCost: amountNum * growth,
      buyingPower: amountNum / growth,
    });
  }

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white rounded-2xl shadow-md border border-gray-100">
      <h1 className="text-2xl font-extrabold mb-2 text-gray-900">
        Inflation Calculator
      </h1>
      <p className="text-gray-500 mb-6 text-sm">
        See how rising prices change what your money can buy.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-semibold mb-1 text-gray-700">
            Amount (KSh)
          </label>
          <input
            type="number"
            min="0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="e.g. 1000"
            className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold mb-1 text-gray-700">
            Yearly Inflation Rate (%)
          </label>
          <input
            type="number"
            min="0"
            step="0.1"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            placeholder="e.g. 5"
            className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold mb-1 text-gray-700">
            Number of Years
          </label>
          <input
            type="number"
            min="0"
            value={years}
            onChange={(e) => setYears(e.target.value)}
            placeholder="e.g. 3"
            className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600"
          />
        </div>

        <button
          type="submit"
          className="w-full bg-green-700 text-white font-bold py-3 rounded-lg hover:bg-green-800 transition"
        >
          Calculate
        </button>
      </form>

      {error && (
        <div className="mt-4">
          <ErrorMessage message={error} />
        </div>
      )}

      {result && (
        <div className="mt-6 p-5 bg-green-50 rounded-xl border border-green-200">
          <p className="text-gray-700 leading-relaxed">
            Something that costs <strong>{formatKsh(result.amount)}</strong>{" "}
            today will cost about{" "}
            <strong className="text-green-800 text-lg">
              {formatKsh(result.futureCost)}
            </strong>{" "}
            in {result.years} years.
          </p>
          <p className="text-gray-700 mt-3 leading-relaxed">
            Or: {formatKsh(result.amount)} in {result.years} years will only buy
            what <strong>{formatKsh(result.buyingPower)}</strong> buys today.
          </p>
          <small className="text-gray-400 mt-4 block italic">
            This is an estimate, not financial advice.
          </small>
        </div>
      )}
    </div>
  );
}

export default InflationCalculator;