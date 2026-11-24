const kes = new Intl.NumberFormat("en-KE");

export const formatKsh = (amount) =>
  `KSh ${kes.format(Math.round(Number(amount) || 0))}`;

// The contract says "title" and "saved_amount", but the database column has
// been called "name" and "current_amount" at times. Accept either.
export const titleOf = (goal) => goal.title ?? goal.name ?? "Untitled goal";
export const savedOf = (goal) =>
  Number(goal.saved_amount ?? goal.current_amount ?? 0);
export const targetOf = (goal) => Number(goal.target_amount ?? 0);

export function percentOf(goal) {
  const target = targetOf(goal);
  if (target <= 0) return 0;
  return Math.min(100, Math.round((savedOf(goal) / target) * 100));
}

// The list endpoint returns { items, page, per_page, total }
export function goalsFrom(data) {
  if (Array.isArray(data)) return data;
  return Array.isArray(data?.items) ? data.items : [];
}