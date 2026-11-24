import { useState } from "react";
import useFetch from "../hooks/useFetch";
import { getSavingsGoals } from "../services/savingsApi";
import GoalCard from "../components/savings/GoalCard";
import GoalForm from "../components/savings/GoalForm";
import {
  formatKsh,
  goalsFrom,
  savedOf,
  targetOf,
} from "../components/savings/goalUtils";

export default function SavingsGoals() {
  const [version, setVersion] = useState(0); // bump to reload the list
  const [showForm, setShowForm] = useState(false);

  const { data, loading, error } = useFetch(getSavingsGoals, [version]);

  const goals = goalsFrom(data);
  const totalSaved = goals.reduce((sum, g) => sum + savedOf(g), 0);
  const totalTarget = goals.reduce((sum, g) => sum + targetOf(g), 0);

  const refresh = () => setVersion((v) => v + 1);

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-green-700">SAVINGS</p>
          <h1 className="text-3xl font-extrabold">Savings goals</h1>
          <p className="mt-1 text-sm text-gray-500">
            Build a small cushion first, so one emergency does not push you into borrowing.
          </p>
        </div>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="rounded-xl bg-green-700 px-6 py-3 font-bold text-white transition hover:bg-green-900"
          >
            + New goal
          </button>
        )}
      </div>

      {showForm && (
        <div className="mb-8">
          <GoalForm
            onCancel={() => setShowForm(false)}
            onCreated={() => {
              setShowForm(false);
              refresh();
            }}
          />
        </div>
      )}

      {error && !loading && (
        <p role="alert" className="rounded-2xl border border-red-100 bg-red-50 p-6 text-center text-sm text-red-700">
          Could not load your savings goals: {error}
        </p>
      )}

      {loading && !data && (
        <p className="rounded-2xl border border-gray-100 bg-white p-8 text-center text-gray-500">
          Loading your goals...
        </p>
      )}

      {data && (
        <>
          <section className="mb-8 grid gap-5 sm:grid-cols-3">
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <p className="text-sm text-gray-500">Total saved</p>
              <h2 className="mt-1 text-2xl font-extrabold text-green-700">{formatKsh(totalSaved)}</h2>
            </div>
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <p className="text-sm text-gray-500">Total target</p>
              <h2 className="mt-1 text-2xl font-extrabold">{formatKsh(totalTarget)}</h2>
            </div>
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <p className="text-sm text-gray-500">Goals</p>
              <h2 className="mt-1 text-2xl font-extrabold">{goals.length}</h2>
            </div>
          </section>

          {goals.length === 0 ? (
            <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center">
              <div className="mb-3 text-4xl">🏦</div>
              <h3 className="font-bold">No savings goals yet</h3>
              <p className="mt-2 text-sm text-gray-500">
                Start small, even KSh 2,000 is a good first emergency cushion.
              </p>
            </div>
          ) : (
            <section className="grid gap-5 md:grid-cols-2">
              {goals.map((goal) => (
                <GoalCard key={goal.id} goal={goal} onChanged={refresh} />
              ))}
            </section>
          )}
        </>
      )}
    </main>
  );
}