import { useCallback, useEffect, useMemo, useState } from "react";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import {
  apiGet,
  apiPost,
  apiPut,
  apiDelete,
} from "../services/api";

const CREDITOR_TYPES = [
  { value: "mobile_money", label: "Mobile Money" },
  { value: "bank", label: "Bank" },
  { value: "sacco", label: "SACCO" },
  { value: "microfinance", label: "Microfinance" },
  { value: "personal", label: "Personal Loan" },
  { value: "other", label: "Other" },
];

const INTEREST_PERIODS = [
  { value: "daily", label: "Daily" },
  { value: "monthly", label: "Monthly" },
  { value: "annually", label: "Annually" },
  { value: "one_time", label: "One-time" },
];

const formatMoney = (amount) =>
  `KSh ${Number(amount || 0).toLocaleString("en-KE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const initialForm = {
  title: "",
  creditor: "",
  creditor_type: "other",
  amount: "",
  interest_rate: "",
  interest_period: "monthly",
  interest_amount: "0",
  amount_paid: "0",
  due_date: "",
};

function getErrorMessage(error, fallback) {
  return error?.message || fallback;
}

function getTotalPayable(debt) {
  if (debt.total_payable !== undefined) {
    return Number(debt.total_payable || 0);
  }

  return (
    Number(debt.amount || 0) +
    Number(debt.interest_amount || 0)
  );
}

function getRemainingAmount(debt) {
  if (debt.remaining_amount !== undefined) {
    return Number(debt.remaining_amount || 0);
  }

  return Math.max(
    getTotalPayable(debt) - Number(debt.amount_paid || 0),
    0
  );
}

export default function Debts() {
  const [debts, setDebts] = useState([]);
  const [creditors, setCreditors] = useState([]);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [filter, setFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [editingDebt, setEditingDebt] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [customCreditor, setCustomCreditor] = useState("");
  const [useCustomCreditor, setUseCustomCreditor] = useState(false);

  const [repaymentDebt, setRepaymentDebt] = useState(null);
  const [repaymentAmount, setRepaymentAmount] = useState("");

  const [showStrategy, setShowStrategy] = useState(false);
  const [availableAmount, setAvailableAmount] = useState("");
  const [strategy, setStrategy] = useState(null);

  const loadDebts = useCallback(async (signal) => {
    const [debtResult, creditorResult] = await Promise.all([
      apiGet("/debts", signal),
      apiGet("/debts/creditors", signal),
    ]);

    if (!Array.isArray(debtResult?.items)) {
      throw new Error("Unexpected response from the debts API.");
    }

    setDebts(debtResult.items);
    setTotal(debtResult.total ?? debtResult.items.length);

    setCreditors(
      Array.isArray(creditorResult?.creditors)
        ? creditorResult.creditors
        : []
    );
  }, []);

  const refreshDebts = useCallback(async () => {
    try {
      setRefreshing(true);
      setError("");
      await loadDebts();
    } catch (err) {
      setError(
        getErrorMessage(err, "Failed to refresh your debts.")
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [loadDebts]);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        setLoading(true);
        setError("");
        await loadDebts(controller.signal);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(
            getErrorMessage(err, "Failed to load your debts.")
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();

    return () => controller.abort();
  }, [loadDebts]);

  const activeDebts = useMemo(
    () => debts.filter((debt) => debt.status === "active"),
    [debts]
  );

  const paidDebts = useMemo(
    () => debts.filter((debt) => debt.status === "paid"),
    [debts]
  );

  const filteredDebts = useMemo(() => {
    if (filter === "active") return activeDebts;
    if (filter === "paid") return paidDebts;
    return debts;
  }, [filter, debts, activeDebts, paidDebts]);

  const outstandingBalance = useMemo(
    () =>
      debts.reduce(
        (sum, debt) => sum + getRemainingAmount(debt),
        0
      ),
    [debts]
  );

  const totalOriginalDebt = useMemo(
    () =>
      debts.reduce(
        (sum, debt) => sum + Number(debt.amount || 0),
        0
      ),
    [debts]
  );

  const totalInterest = useMemo(
    () =>
      debts.reduce(
        (sum, debt) => sum + Number(debt.interest_amount || 0),
        0
      ),
    [debts]
  );

  const totalPayable = useMemo(
    () =>
      debts.reduce(
        (sum, debt) => sum + getTotalPayable(debt),
        0
      ),
    [debts]
  );

  const totalPaid = useMemo(
    () =>
      debts.reduce(
        (sum, debt) => sum + Number(debt.amount_paid || 0),
        0
      ),
    [debts]
  );

  function openCreateForm() {
    setEditingDebt(null);
    setForm(initialForm);
    setCustomCreditor("");
    setUseCustomCreditor(false);
    setActionError("");
    setSuccessMessage("");
    setShowForm(true);
  }

  function openEditForm(debt) {
    const matchingCreditor = creditors.find(
      (creditor) => creditor.name === debt.creditor
    );

    setEditingDebt(debt);

    setForm({
      title: debt.title || "",
      creditor: matchingCreditor ? debt.creditor : "__custom__",
      creditor_type: debt.creditor_type || "other",
      amount: String(debt.amount ?? ""),
      interest_rate:
        debt.interest_rate == null
          ? ""
          : String(debt.interest_rate),
      interest_period: debt.interest_period || "monthly",
      interest_amount: String(debt.interest_amount ?? 0),
      amount_paid: String(debt.amount_paid ?? 0),
      due_date: debt.due_date || "",
    });

    setCustomCreditor(
      matchingCreditor ? "" : debt.creditor || ""
    );

    setUseCustomCreditor(!matchingCreditor);
    setActionError("");
    setSuccessMessage("");
    setShowForm(true);
  }

  function closeForm() {
    if (saving) return;

    setShowForm(false);
    setEditingDebt(null);
    setForm(initialForm);
    setCustomCreditor("");
    setUseCustomCreditor(false);
    setActionError("");
  }

  function handleFormChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleCreditorChange(event) {
    const value = event.target.value;

    if (value === "__custom__") {
      setUseCustomCreditor(true);

      setForm((previous) => ({
        ...previous,
        creditor: "__custom__",
      }));

      return;
    }

    const selected = creditors.find(
      (creditor) => creditor.name === value
    );

    setUseCustomCreditor(false);
    setCustomCreditor("");

    setForm((previous) => ({
      ...previous,
      creditor: value,
      creditor_type: selected?.type || previous.creditor_type,
    }));
  }

  async function handleSaveDebt(event) {
    event.preventDefault();
    setActionError("");
    setSuccessMessage("");

    const creditor = useCustomCreditor
      ? customCreditor.trim()
      : form.creditor.trim();

    const amount = Number(form.amount);
    const interestRate =
      form.interest_rate.trim() === ""
        ? null
        : Number(form.interest_rate);
    const interestAmount = Number(form.interest_amount);
    const amountPaid = Number(form.amount_paid);

    if (!form.title.trim()) {
      setActionError("Please enter a debt title.");
      return;
    }

    if (!creditor || creditor === "__custom__") {
      setActionError("Please select or enter a creditor.");
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      setActionError(
        "The original debt amount must be greater than zero."
      );
      return;
    }

    if (
      interestRate !== null &&
      (!Number.isFinite(interestRate) || interestRate < 0)
    ) {
      setActionError(
        "Enter a valid non-negative interest rate."
      );
      return;
    }

    if (
      !Number.isFinite(interestAmount) ||
      interestAmount < 0
    ) {
      setActionError(
        "The interest amount cannot be negative."
      );
      return;
    }

    const total = amount + interestAmount;

    if (
      !Number.isFinite(amountPaid) ||
      amountPaid < 0 ||
      amountPaid > total
    ) {
      setActionError(
        "The amount paid cannot be negative or exceed the total payable amount."
      );
      return;
    }

    const payload = {
      title: form.title.trim(),
      creditor,
      creditor_type: form.creditor_type,
      amount,
      interest_rate: interestRate,
      interest_period: form.interest_period || "monthly",
      interest_amount: interestAmount,
      amount_paid: amountPaid,
      due_date: form.due_date || null,
    };

    try {
      setSaving(true);

      if (editingDebt) {
        await apiPut(`/debts/${editingDebt.id}`, payload);
        setSuccessMessage("Debt updated successfully.");
      } else {
        await apiPost("/debts", payload);
        setSuccessMessage("Debt added successfully.");
      }

      setShowForm(false);
      setEditingDebt(null);
      setForm(initialForm);
      setCustomCreditor("");
      setUseCustomCreditor(false);

      await loadDebts();
    } catch (err) {
      setActionError(
        getErrorMessage(err, "Unable to save this debt.")
      );
    } finally {
      setSaving(false);
    }
  }

  function openRepayment(debt) {
    setRepaymentDebt(debt);
    setRepaymentAmount("");
    setActionError("");
    setSuccessMessage("");
  }

  async function handleRepayment(event) {
    event.preventDefault();
    setActionError("");
    setSuccessMessage("");

    if (!repaymentDebt) return;

    const payment = Number(repaymentAmount);
    const currentPaid = Number(
      repaymentDebt.amount_paid || 0
    );
    const remaining = getRemainingAmount(repaymentDebt);

    if (!Number.isFinite(payment) || payment <= 0) {
      setActionError(
        "Enter a repayment amount greater than zero."
      );
      return;
    }

    if (payment > remaining) {
      setActionError(
        `This payment exceeds the remaining balance of ${formatMoney(
          remaining
        )}.`
      );
      return;
    }

    try {
      setSaving(true);

      await apiPut(`/debts/${repaymentDebt.id}`, {
        amount_paid: Number(
          (currentPaid + payment).toFixed(2)
        ),
      });

      setRepaymentDebt(null);
      setRepaymentAmount("");
      setSuccessMessage(
        "Repayment recorded successfully."
      );

      await loadDebts();
    } catch (err) {
      setActionError(
        getErrorMessage(err, "Unable to record this repayment.")
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteDebt(debt) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${debt.title}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    setActionError("");
    setSuccessMessage("");

    try {
      setSaving(true);

      await apiDelete(`/debts/${debt.id}`);

      setSuccessMessage("Debt deleted successfully.");
      await loadDebts();
    } catch (err) {
      setActionError(
        getErrorMessage(err, "Unable to delete this debt.")
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleStrategy(event) {
    event.preventDefault();
    setActionError("");
    setStrategy(null);

    const amount = Number(availableAmount);

    if (!Number.isFinite(amount) || amount <= 0) {
      setActionError(
        "Enter an available amount greater than zero."
      );
      return;
    }

    if (activeDebts.length === 0) {
      setActionError(
        "You do not have any active debts to include in a repayment strategy."
      );
      return;
    }

    try {
      setSaving(true);

      const result = await apiPost("/debts/strategy", {
        available_amount: amount,
        debt_ids: activeDebts.map((debt) => debt.id),
      });

      setStrategy(result);
    } catch (err) {
      setActionError(
        getErrorMessage(
          err,
          "Unable to generate a repayment strategy."
        )
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <Loader message="Loading your debts..." />;
  }

  if (error) {
    return (
      <main className="mx-auto max-w-7xl px-5 py-8 lg:px-8">
        <h1 className="mb-6 text-3xl font-extrabold">
          My Debts
        </h1>
        <ErrorMessage
          message={error}
          onRetry={refreshDebts}
        />
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-5 py-8 lg:px-8">
      <section className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-sm font-semibold text-green-700">
            DEBT MANAGEMENT
          </p>

          <h1 className="text-3xl font-extrabold text-gray-900">
            My Debts
          </h1>

          <p className="mt-2 text-gray-500">
            Track what you owe, record interest and repayments,
            and plan how to become debt-free.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="rounded-xl bg-green-700 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-green-800"
        >
          + Add New Debt
        </button>
      </section>

      {successMessage && (
        <div
          role="status"
          className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-800"
        >
          {successMessage}
        </div>
      )}

      {actionError && !showForm && !repaymentDebt && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {actionError}

          <button
            type="button"
            onClick={() => setActionError("")}
            className="ml-3 font-bold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <section className="mb-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-5">
        <article className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <p className="text-sm text-gray-500">
            Total debt records
          </p>
          <h2 className="mt-2 text-3xl font-extrabold text-gray-900">
            {total}
          </h2>
        </article>

        <article className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <p className="text-sm text-gray-500">
            Original principal
          </p>
          <h2 className="mt-2 text-xl font-extrabold text-gray-900">
            {formatMoney(totalOriginalDebt)}
          </h2>
        </article>

        <article className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <p className="text-sm text-gray-500">
            Recorded interest
          </p>
          <h2 className="mt-2 text-xl font-extrabold text-gray-900">
            {formatMoney(totalInterest)}
          </h2>
        </article>

        <article className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <p className="text-sm text-gray-500">
            Total paid
          </p>
          <h2 className="mt-2 text-xl font-extrabold text-green-700">
            {formatMoney(totalPaid)}
          </h2>
        </article>

        <article className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <p className="text-sm text-gray-500">
            Outstanding balance
          </p>
          <h2 className="mt-2 text-xl font-extrabold text-red-600">
            {formatMoney(outstandingBalance)}
          </h2>
          <p className="mt-2 text-xs text-gray-400">
            Total payable: {formatMoney(totalPayable)}
          </p>
        </article>
      </section>

      <section className="mb-8 rounded-2xl border border-green-100 bg-green-50 p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Debt repayment planner
            </h2>

            <p className="mt-1 text-sm text-gray-600">
              Get a suggested way to allocate money towards
              your active debts.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setShowStrategy((previous) => !previous);
              setStrategy(null);
              setActionError("");
            }}
            className="rounded-xl border border-green-700 px-5 py-2.5 text-sm font-semibold text-green-800 transition hover:bg-green-100"
          >
            {showStrategy ? "Close planner" : "Plan repayments"}
          </button>
        </div>

        {showStrategy && (
          <div className="mt-6 border-t border-green-200 pt-5">
            <form
              onSubmit={handleStrategy}
              className="flex flex-col gap-3 sm:flex-row sm:items-end"
            >
              <div className="flex-1">
                <label
                  htmlFor="availableAmount"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  How much money can you use for repayments?
                </label>

                <input
                  id="availableAmount"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={availableAmount}
                  onChange={(event) =>
                    setAvailableAmount(event.target.value)
                  }
                  placeholder="e.g. 5000"
                  required
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-green-700 px-6 py-3 font-semibold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? "Generating..." : "Generate strategy"}
              </button>
            </form>

            {strategy && (
              <div className="mt-6 rounded-xl border border-green-200 bg-white p-5">
                <h3 className="font-bold text-gray-900">
                  Recommended repayment strategy
                </h3>

                {strategy.summary && (
                  <p className="mt-2 text-sm text-gray-600">
                    {strategy.summary}
                  </p>
                )}

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-lg bg-gray-50 p-4">
                    <p className="text-xs text-gray-500">
                      Total remaining debt
                    </p>
                    <p className="mt-1 text-lg font-bold">
                      {formatMoney(
                        strategy.total_remaining_debt
                      )}
                    </p>
                  </div>

                  <div className="rounded-lg bg-gray-50 p-4">
                    <p className="text-xs text-gray-500">
                      Available repayment money
                    </p>
                    <p className="mt-1 text-lg font-bold">
                      {formatMoney(strategy.available_amount)}
                    </p>
                  </div>
                </div>

                {Array.isArray(strategy.recommended_plan) &&
                  strategy.recommended_plan.length > 0 && (
                    <div className="mt-4">
                      <h4 className="mb-2 text-sm font-bold text-gray-800">
                        Plan
                      </h4>

                      <div className="space-y-2">
                        {strategy.recommended_plan.map((item) => (
                          <div
                            key={item.debt_id}
                            className="flex justify-between gap-3 text-sm"
                          >
                            <span>{item.creditor}</span>
                            <strong>
                              {formatMoney(item.suggested_payment)}
                            </strong>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                {Array.isArray(strategy.allocations) &&
                  strategy.allocations.length > 0 && (
                    <div className="mt-5">
                      <h4 className="mb-3 text-sm font-bold text-gray-800">
                        Suggested allocations
                      </h4>

                      <div className="space-y-3">
                        {strategy.allocations.map((allocation) => (
                          <div
                            key={allocation.debt_id}
                            className="rounded-lg border border-gray-100 p-4"
                          >
                            <div className="flex flex-col justify-between gap-2 sm:flex-row">
                              <div>
                                <p className="font-semibold text-gray-900">
                                  {allocation.creditor}
                                </p>

                                <p className="mt-1 text-xs text-gray-500">
                                  Remaining:{" "}
                                  {formatMoney(
                                    allocation.remaining_amount
                                  )}
                                </p>

                                {allocation.interest_rate != null && (
                                  <p className="mt-1 text-xs text-gray-500">
                                    Rate: {allocation.interest_rate}%{" "}
                                    {allocation.interest_period}
                                  </p>
                                )}
                              </div>

                              <p className="font-bold text-green-700">
                                {formatMoney(
                                  allocation.suggested_payment
                                )}
                              </p>
                            </div>

                            {allocation.priority_reason && (
                              <p className="mt-2 text-xs text-gray-500">
                                {allocation.priority_reason}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                {strategy.strategy_note && (
                  <p className="mt-4 rounded-lg bg-gray-50 p-3 text-xs text-gray-500">
                    {strategy.strategy_note}
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </section>

      <section>
        <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              Your debt records
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Manage your loans, interest, and repayment progress.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm outline-none focus:border-green-600"
              aria-label="Filter debts"
            >
              <option value="all">All debts</option>
              <option value="active">Active debts</option>
              <option value="paid">Paid debts</option>
            </select>

            <button
              type="button"
              onClick={refreshDebts}
              disabled={refreshing}
              className="rounded-lg border border-green-700 px-4 py-2 text-sm font-semibold text-green-700 hover:bg-green-50 disabled:opacity-60"
            >
              {refreshing ? "Refreshing..." : "Refresh"}
            </button>
          </div>
        </div>

        {filteredDebts.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center">
            <p className="text-4xl">💰</p>

            <h3 className="mt-3 font-bold text-gray-900">
              {filter === "active"
                ? "No active debts"
                : filter === "paid"
                  ? "No paid debts"
                  : "No debts found"}
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              {filter === "all"
                ? "Add your first debt to start tracking your repayments."
                : "There are no records matching this filter."}
            </p>

            {filter === "all" && (
              <button
                type="button"
                onClick={openCreateForm}
                className="mt-5 rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white hover:bg-green-800"
              >
                Add your first debt
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {filteredDebts.map((debt) => {
              const amount = Number(debt.amount || 0);
              const paid = Number(debt.amount_paid || 0);
              const interest = Number(
                debt.interest_amount || 0
              );
              const payable = getTotalPayable(debt);
              const remaining = getRemainingAmount(debt);

              const progress =
                payable > 0
                  ? Math.min(
                      100,
                      Math.max(0, (paid / payable) * 100)
                    )
                  : 0;

              return (
                <article
                  key={debt.id}
                  className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="break-words font-bold text-gray-900">
                        {debt.title}
                      </h3>

                      <p className="mt-1 text-sm text-gray-500">
                        {debt.creditor}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                        debt.status === "paid"
                          ? "bg-green-100 text-green-700"
                          : "bg-yellow-100 text-yellow-800"
                      }`}
                    >
                      {debt.status === "paid" ? "Paid" : "Active"}
                    </span>
                  </div>

                  <div className="mt-6 grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-500">
                        Original principal
                      </p>
                      <p className="mt-1 font-bold text-gray-900">
                        {formatMoney(amount)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">
                        Interest amount
                      </p>
                      <p className="mt-1 font-bold text-gray-900">
                        {formatMoney(interest)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">
                        Total payable
                      </p>
                      <p className="mt-1 font-bold text-gray-900">
                        {formatMoney(payable)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">
                        Amount paid
                      </p>
                      <p className="mt-1 font-bold text-green-700">
                        {formatMoney(paid)}
                      </p>
                    </div>

                    <div className="col-span-2 rounded-xl bg-green-50 p-4">
                      <p className="text-sm text-gray-600">
                        Remaining balance
                      </p>

                      <p className="mt-1 text-2xl font-extrabold text-green-800">
                        {formatMoney(remaining)}
                      </p>
                    </div>
                  </div>

                  {debt.interest_rate != null && (
                    <div className="mt-4 rounded-lg bg-gray-50 p-3">
                      <p className="text-xs text-gray-500">
                        Recorded interest rate
                      </p>

                      <p className="mt-1 text-sm font-semibold text-gray-800">
                        {debt.interest_rate}%{" "}
                        {INTEREST_PERIODS.find(
                          (period) =>
                            period.value === debt.interest_period
                        )?.label || "Monthly"}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        Rate is for reference. Interest is entered manually.
                      </p>
                    </div>
                  )}

                  <div className="mt-4">
                    <div className="mb-2 flex justify-between text-xs text-gray-500">
                      <span>Repayment progress</span>
                      <span>{progress.toFixed(1)}%</span>
                    </div>

                    <div
                      className="h-2 overflow-hidden rounded-full bg-gray-100"
                      role="progressbar"
                      aria-valuenow={progress}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label="Repayment progress"
                    >
                      <div
                        className="h-full rounded-full bg-green-600 transition-all"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-4 border-t border-gray-100 pt-4">
                    <p className="text-xs text-gray-500">
                      Due date: {debt.due_date || "Not specified"}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      Type:{" "}
                      {CREDITOR_TYPES.find(
                        (type) =>
                          type.value === debt.creditor_type
                      )?.label || debt.creditor_type || "Other"}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {debt.status !== "paid" && remaining > 0 && (
                      <button
                        type="button"
                        onClick={() => openRepayment(debt)}
                        className="rounded-lg bg-green-700 px-3 py-2 text-xs font-semibold text-white hover:bg-green-800"
                      >
                        Record repayment
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => openEditForm(debt)}
                      className="rounded-lg border border-gray-300 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteDebt(debt)}
                      disabled={saving}
                      className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                    >
                      Delete
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="debtFormTitle"
            className="my-4 max-h-[calc(100vh-2rem)] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="mb-6 flex items-center justify-between gap-3">
              <div>
                <h2
                  id="debtFormTitle"
                  className="text-xl font-bold text-gray-900"
                >
                  {editingDebt ? "Edit debt" : "Add a new debt"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Enter the details of the loan or money you owe.
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                disabled={saving}
                aria-label="Close form"
                className="rounded-lg px-3 py-2 text-xl text-gray-500 hover:bg-gray-100"
              >
                ×
              </button>
            </div>

            {actionError && (
              <div
                role="alert"
                className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700"
              >
                {actionError}
              </div>
            )}

            <form
              onSubmit={handleSaveDebt}
              className="space-y-4"
            >
              <div>
                <label
                  htmlFor="title"
                  className="mb-1.5 block text-sm font-semibold text-gray-700"
                >
                  Debt title
                </label>

                <input
                  id="title"
                  name="title"
                  type="text"
                  maxLength={120}
                  value={form.title}
                  onChange={handleFormChange}
                  placeholder="e.g. Personal loan"
                  required
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />
              </div>

              <div>
                <label
                  htmlFor="creditor"
                  className="mb-1.5 block text-sm font-semibold text-gray-700"
                >
                  Creditor
                </label>

                <select
                  id="creditor"
                  value={
                    useCustomCreditor
                      ? "__custom__"
                      : form.creditor
                  }
                  onChange={handleCreditorChange}
                  required
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 outline-none focus:border-green-600"
                >
                  <option value="">Select a creditor</option>

                  {creditors.map((creditor) => (
                    <option
                      key={`${creditor.name}-${creditor.type}`}
                      value={creditor.name}
                    >
                      {creditor.name}
                    </option>
                  ))}

                  <option value="__custom__">
                    Other / Custom creditor
                  </option>
                </select>
              </div>

              {useCustomCreditor && (
                <div>
                  <label
                    htmlFor="customCreditor"
                    className="mb-1.5 block text-sm font-semibold text-gray-700"
                  >
                    Custom creditor name
                  </label>

                  <input
                    id="customCreditor"
                    type="text"
                    maxLength={100}
                    value={customCreditor}
                    onChange={(event) =>
                      setCustomCreditor(event.target.value)
                    }
                    placeholder="Enter creditor name"
                    required
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-green-600"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="creditor_type"
                  className="mb-1.5 block text-sm font-semibold text-gray-700"
                >
                  Creditor type
                </label>

                <select
                  id="creditor_type"
                  name="creditor_type"
                  value={form.creditor_type}
                  onChange={handleFormChange}
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 outline-none focus:border-green-600"
                >
                  {CREDITOR_TYPES.map((type) => (
                    <option
                      key={type.value}
                      value={type.value}
                    >
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="amount"
                    className="mb-1.5 block text-sm font-semibold text-gray-700"
                  >
                    Original principal (KSh)
                  </label>

                  <input
                    id="amount"
                    name="amount"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={form.amount}
                    onChange={handleFormChange}
                    placeholder="e.g. 15000"
                    required
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-green-600"
                  />
                </div>

                <div>
                  <label
                    htmlFor="amount_paid"
                    className="mb-1.5 block text-sm font-semibold text-gray-700"
                  >
                    Already paid (KSh)
                  </label>

                  <input
                    id="amount_paid"
                    name="amount_paid"
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.amount_paid}
                    onChange={handleFormChange}
                    required
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-green-600"
                  />
                </div>
              </div>

              <div className="rounded-xl border border-gray-200 p-4">
                <h3 className="font-semibold text-gray-900">
                  Interest details
                </h3>

                <p className="mt-1 text-xs text-gray-500">
                  Enter the rate and actual interest amount provided
                  by your lender. The system will not calculate
                  interest automatically.
                </p>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="interest_rate"
                      className="mb-1.5 block text-sm font-semibold text-gray-700"
                    >
                      Interest rate (%)
                    </label>

                    <input
                      id="interest_rate"
                      name="interest_rate"
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.interest_rate}
                      onChange={handleFormChange}
                      placeholder="e.g. 18"
                      className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-green-600"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="interest_period"
                      className="mb-1.5 block text-sm font-semibold text-gray-700"
                    >
                      Interest period
                    </label>

                    <select
                      id="interest_period"
                      name="interest_period"
                      value={form.interest_period}
                      onChange={handleFormChange}
                      className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 outline-none focus:border-green-600"
                    >
                      {INTEREST_PERIODS.map((period) => (
                        <option
                          key={period.value}
                          value={period.value}
                        >
                          {period.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="interest_amount"
                      className="mb-1.5 block text-sm font-semibold text-gray-700"
                    >
                      Actual interest amount (KSh)
                    </label>

                    <input
                      id="interest_amount"
                      name="interest_amount"
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.interest_amount}
                      onChange={handleFormChange}
                      required
                      className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-green-600"
                    />
                  </div>
                </div>

                <div className="mt-4 rounded-lg bg-gray-50 p-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">
                      Total payable
                    </span>

                    <strong className="text-gray-900">
                      {formatMoney(
                        Math.max(
                          0,
                          Number(form.amount || 0) +
                            Number(form.interest_amount || 0)
                        )
                      )}
                    </strong>
                  </div>

                  <p className="mt-1 text-xs text-gray-500">
                    Principal plus manually entered interest.
                  </p>
                </div>
              </div>

              <div>
                <label
                  htmlFor="due_date"
                  className="mb-1.5 block text-sm font-semibold text-gray-700"
                >
                  Due date
                </label>

                <input
                  id="due_date"
                  name="due_date"
                  type="date"
                  value={form.due_date}
                  onChange={handleFormChange}
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-green-600"
                />
              </div>

              <div className="flex flex-col-reverse gap-3 pt-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="rounded-xl border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : editingDebt
                      ? "Save changes"
                      : "Add debt"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {repaymentDebt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="repaymentTitle"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <h2
              id="repaymentTitle"
              className="text-xl font-bold text-gray-900"
            >
              Record repayment
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              {repaymentDebt.title} — {repaymentDebt.creditor}
            </p>

            <div className="mt-4 rounded-xl bg-green-50 p-4">
              <p className="text-xs text-gray-500">
                Current remaining balance
              </p>

              <p className="mt-1 text-xl font-extrabold text-green-800">
                {formatMoney(getRemainingAmount(repaymentDebt))}
              </p>

              <p className="mt-1 text-xs text-gray-500">
                Total payable:{" "}
                {formatMoney(getTotalPayable(repaymentDebt))}
              </p>
            </div>

            {actionError && (
              <div
                role="alert"
                className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700"
              >
                {actionError}
              </div>
            )}

            <form
              onSubmit={handleRepayment}
              className="mt-5 space-y-4"
            >
              <div>
                <label
                  htmlFor="repaymentAmount"
                  className="mb-1.5 block text-sm font-semibold text-gray-700"
                >
                  Repayment amount (KSh)
                </label>

                <input
                  id="repaymentAmount"
                  type="number"
                  min="0.01"
                  max={getRemainingAmount(repaymentDebt)}
                  step="0.01"
                  value={repaymentAmount}
                  onChange={(event) =>
                    setRepaymentAmount(event.target.value)
                  }
                  placeholder="Enter payment amount"
                  required
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-green-600"
                />
              </div>

              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => {
                    if (!saving) {
                      setRepaymentDebt(null);
                      setActionError("");
                    }
                  }}
                  disabled={saving}
                  className="rounded-xl border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white hover:bg-green-800 disabled:opacity-60"
                >
                  {saving ? "Recording..." : "Record payment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
