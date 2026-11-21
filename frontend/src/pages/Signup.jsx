import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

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

export default function Signup() {
  const { register, isLoggedIn } = useAuth();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    occupation: "",
    income_frequency: "monthly",
    income_amount: "",
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (isLoggedIn) return <Navigate to="/my-dashboard" replace />;

  const update = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setFieldErrors({});

    // Quick checks before calling the server (the server checks again)
    const problems = {};
    if (form.password.length < 6) {
      problems.password = "Use at least 6 characters.";
    }
    if (form.income_amount !== "" && Number(form.income_amount) <= 0) {
      problems.income_amount = "Must be greater than 0.";
    }
    if (Object.keys(problems).length) {
      setFieldErrors(problems);
      return;
    }

    // Send only fields the contract knows about. Unknown fields are rejected with 400.
    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      password: form.password,
      income_frequency: form.income_frequency,
    };
    if (form.occupation.trim()) payload.occupation = form.occupation.trim();
    if (form.income_amount !== "") payload.income_amount = Number(form.income_amount);

    setSubmitting(true);
    try {
      await register(payload);
    } catch (err) {
      setFieldErrors(err.details || {});
      setError(err.message || "Could not create your account.");
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-10">
      <div className="w-full rounded-2xl border border-gray-100 bg-white p-8 shadow-sm">
        <p className="text-sm font-semibold text-green-700">GET STARTED</p>
        <h1 className="mt-1 text-2xl font-extrabold">Create your account</h1>
        <p className="mt-2 text-sm text-gray-500">
          Plan your month and make every shilling work harder.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <Field label="Full name" error={fieldErrors.name}>
            <input
              required
              maxLength={100}
              autoComplete="name"
              value={form.name}
              onChange={update("name")}
              className={inputClass}
            />
          </Field>

          <Field label="Email" error={fieldErrors.email}>
            <input
              type="email"
              required
              autoComplete="email"
              value={form.email}
              onChange={update("email")}
              className={inputClass}
              placeholder="you@example.com"
            />
          </Field>

          <Field label="Password" hint="(at least 6 characters)" error={fieldErrors.password}>
            <input
              type="password"
              required
              minLength={6}
              maxLength={72}
              autoComplete="new-password"
              value={form.password}
              onChange={update("password")}
              className={inputClass}
            />
          </Field>

          <Field label="Occupation" hint="(optional)" error={fieldErrors.occupation}>
            <input
              maxLength={100}
              value={form.occupation}
              onChange={update("occupation")}
              className={inputClass}
              placeholder="e.g. Mama Mboga, Boda Boda Rider, Teacher"
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="How often are you paid?" error={fieldErrors.income_frequency}>
              <select
                value={form.income_frequency}
                onChange={update("income_frequency")}
                className={inputClass}
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </Field>

            <Field label="Income (KSh)" hint="(optional)" error={fieldErrors.income_amount}>
              <input
                type="number"
                min="1"
                step="1"
                value={form.income_amount}
                onChange={update("income_amount")}
                className={inputClass}
                placeholder="25000"
              />
            </Field>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-green-700 px-4 py-3 font-bold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-green-700 hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </main>
  );
}