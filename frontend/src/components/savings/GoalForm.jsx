import { useState } from "react";
import { createSavingsGoal } from "../../services/savingsApi";

const inputClass =
  "w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-600";

function Field({ label, hint, error, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-semibold">
        {label}
        {hint && <span className="ml-1 font-normal text-gray-400">{hint}</span>}
      </span>
      {children}
      {error && (
        <p className="mt-1 text-xs text-red-600">
          {Array.isArray(error) ? error.join(" ") : error}
        </p>
      )}
    </label>
  );
}

export default function GoalForm({ onCreated, onCancel }) {
  const [form, setForm] = useState({
    title: "",
    goal_type: "emergency",
    frequency: "monthly",
    withdrawal_window_days: "3",
    target_amount: "",
    saved_amount: "",
    deadline: "",
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const update = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setFieldErrors({});

    const problems = {};
    if (!(Number(form.target_amount) > 0)) {
      problems.target_amount = "Must be greater than 0.";
    }
    if (form.saved_amount !== "" && Number(form.saved_amount) < 0) {
      problems.saved_amount = "Cannot be negative.";
    }
    if (Object.keys(problems).length) {
      setFieldErrors(problems);
      return;
    }

    // Send only fields the contract knows about
    const payload = {
      title: form.title.trim(),
      goal_type: form.goal_type,
      frequency: form.frequency,
      target_amount: Math.round(Number(form.target_amount)),
    };
    if (form.goal_type === "emergency") {
      payload.withdrawal_window_days = Number(form.withdrawal_window_days);
    }
    if (form.saved_amount !== "") {
      payload.saved_amount = Math.round(Number(form.saved_amount));
    }
    if (form.deadline) payload.deadline = form.deadline;

    setSubmitting(true);
    try {
      await createSavingsGoal(payload);
      onCreated();
    } catch (err) {
      setFieldErrors(err.details || {});
      setError(err.message || "Could not create the goal.");
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
    >
      <h2 className="text-lg font-bold">New savings goal</h2>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Field label="Goal name" error={fieldErrors.title}>
            <input
              required
              maxLength={120}
              value={form.title}
              onChange={update("title")}
              className={inputClass}
              placeholder="e.g. Emergency fund, School fees, New phone"
            />
          </Field>
        </div>

        <Field label="Type" error={fieldErrors.goal_type}>
          <select value={form.goal_type} onChange={update("goal_type")} className={inputClass}>
            <option value="emergency">Emergency fund</option>
            <option value="general">General goal</option>
          </select>
        </Field>

        <Field label="I will save" error={fieldErrors.frequency}>
          <select value={form.frequency} onChange={update("frequency")} className={inputClass}>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
          </select>
        </Field>

        <Field label="Target (KSh)" error={fieldErrors.target_amount}>
          <input
            type="number"
            required
            min="1"
            step="1"
            value={form.target_amount}
            onChange={update("target_amount")}
            className={inputClass}
            placeholder="2000"
          />
        </Field>

        <Field label="Already saved (KSh)" hint="(optional)" error={fieldErrors.saved_amount}>
          <input
            type="number"
            min="0"
            step="1"
            value={form.saved_amount}
            onChange={update("saved_amount")}
            className={inputClass}
            placeholder="0"
          />
        </Field>

        {form.goal_type === "emergency" && (
          <Field
            label="Allow withdrawals every"
            error={fieldErrors.withdrawal_window_days}
          >
            <select
              value={form.withdrawal_window_days}
              onChange={update("withdrawal_window_days")}
              className={inputClass}
            >
              <option value="3">3 days</option>
              <option value="4">4 days</option>
              <option value="7">1 week</option>
              <option value="30">1 month</option>
            </select>
          </Field>
        )}

        <Field label="Deadline" hint="(optional)" error={fieldErrors.deadline}>
          <input
            type="date"
            value={form.deadline}
            onChange={update("deadline")}
            className={inputClass}
          />
        </Field>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="rounded-xl bg-green-700 px-6 py-3 font-bold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Saving..." : "Create goal"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl border border-gray-200 px-6 py-3 font-semibold text-gray-600 transition hover:border-gray-300"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}