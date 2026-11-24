import { useState } from "react";
import {
  contributeToGoal,
  deleteSavingsGoal,
  withdrawFromGoal,
} from "../../services/savingsApi";
import { formatKsh, percentOf, savedOf, targetOf, titleOf } from "./goalUtils";

export default function GoalCard({ goal, onChanged }) {
  const [mode, setMode] = useState(null); // null | "contribute" | "withdraw"
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const saved = savedOf(goal);
  const target = targetOf(goal);
  const percent = percentOf(goal);
  const complete = target > 0 && saved >= target;

  function open(nextMode) {
    setMode(nextMode);
    setAmount("");
    setReason("");
    setError("");
  }

  async function submit(e) {
    e.preventDefault();
    const value = Math.round(Number(amount));
    if (!Number.isFinite(value) || value <= 0) {
      setError("Enter an amount greater than 0.");
      return;
    }

    setBusy(true);
    setError("");
    try {
      if (mode === "contribute") {
        await contributeToGoal(goal.id, value);
      } else {
        await withdrawFromGoal(goal.id, value, reason.trim() || undefined);
      }
      setMode(null);
      onChanged();
    } catch (err) {
      // e.g. "Insufficient saved funds" or the withdrawal cooldown message
      setError(err.message || "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!window.confirm(`Delete "${titleOf(goal)}"? This cannot be undone.`)) return;
    setBusy(true);
    setError("");
    try {
      await deleteSavingsGoal(goal.id);
      onChanged();
    } catch (err) {
      setError(err.message || "Could not delete this goal.");
      setBusy(false);
    }
  }

  return (
    <article className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold">{titleOf(goal)}</h3>
          <div className="mt-2 flex flex-wrap gap-2 text-xs font-semibold">
            <span className="rounded-full bg-green-100 px-3 py-1 text-green-800">
              {goal.goal_type === "emergency" ? "Emergency fund" : "General goal"}
            </span>
            {goal.frequency && (
              <span className="rounded-full bg-gray-100 px-3 py-1 text-gray-600">
                Saving {goal.frequency}
              </span>
            )}
            {goal.deadline && (
              <span className="rounded-full bg-gray-100 px-3 py-1 text-gray-600">
                By {goal.deadline}
              </span>
            )}
          </div>
        </div>
        {complete && (
          <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-bold text-yellow-800">
            Goal reached 🎉
          </span>
        )}
      </div>

      <div className="mt-5">
        <div className="mb-1 flex items-end justify-between text-sm">
          <span className="font-extrabold text-green-700">{formatKsh(saved)}</span>
          <span className="text-gray-500">of {formatKsh(target)}</span>
        </div>
        <div
          className="h-3 overflow-hidden rounded-full bg-gray-100"
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-green-600 transition-all"
            style={{ width: `${percent}%` }}
          />
        </div>
        <p className="mt-1 text-xs text-gray-400">{percent}% saved</p>
      </div>

      {goal.goal_type === "emergency" && goal.withdrawal_window_days && (
        <p className="mt-3 text-xs text-gray-500">
          You can withdraw every {goal.withdrawal_window_days} days.
          {goal.last_withdrawal_at &&
            ` Last withdrawal: ${new Date(goal.last_withdrawal_at).toLocaleDateString("en-KE")}.`}
        </p>
      )}

      {mode ? (
        <form onSubmit={submit} className="mt-5 space-y-3 rounded-xl bg-gray-50 p-4">
          <p className="text-sm font-semibold">
            {mode === "contribute" ? "Add money to this goal" : "Withdraw from this goal"}
          </p>
          <input
            type="number"
            min="1"
            step="1"
            required
            autoFocus
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Amount in KSh"
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-600"
          />
          {mode === "withdraw" && (
            <input
              maxLength={120}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Reason (optional), e.g. Urgent medical expense"
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-600"
            />
          )}
          {error && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={busy}
              className="rounded-xl bg-green-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-green-900 disabled:opacity-60"
            >
              {busy ? "Please wait..." : "Confirm"}
            </button>
            <button
              type="button"
              onClick={() => setMode(null)}
              className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-600"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          {error && (
            <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              onClick={() => open("contribute")}
              disabled={busy}
              className="rounded-xl bg-green-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-green-900 disabled:opacity-60"
            >
              Add money
            </button>
            <button
              onClick={() => open("withdraw")}
              disabled={busy}
              className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-green-600 hover:text-green-700 disabled:opacity-60"
            >
              Withdraw
            </button>
            <button
              onClick={remove}
              disabled={busy}
              className="ml-auto rounded-xl px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-60"
            >
              Delete
            </button>
          </div>
        </>
      )}
    </article>
  );
}