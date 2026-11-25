import { apiGet, apiPost, apiPut, apiDelete } from "./api";

// API_CONTRACT.md, section 6. Amounts are whole shillings.
export function getSavingsGoals(signal) {
  return apiGet("/savings-goals?per_page=100", signal);
}

export function createSavingsGoal(payload) {
  return apiPost("/savings-goals", payload);
}

export function updateSavingsGoal(id, payload) {
  return apiPut(`/savings-goals/${id}`, payload);
}

export function deleteSavingsGoal(id) {
  return apiDelete(`/savings-goals/${id}`);
}

export function contributeToGoal(id, amount) {
  return apiPost(`/savings-goals/${id}/contribute`, { amount });
}

export function withdrawFromGoal(id, amount, reason) {
  const payload = { amount };
  if (reason) payload.reason = reason;
  return apiPost(`/savings-goals/${id}/withdraw`, payload);
}
