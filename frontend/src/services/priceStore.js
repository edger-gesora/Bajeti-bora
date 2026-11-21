const STORAGE_KEY = "bajeti_bora_prices";

function readAll() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeAll(prices) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(prices));
}

function createId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Returns every saved price, newest first. */
export function getPrices() {
  return readAll().sort(
    (a, b) => new Date(b.submittedAt) - new Date(a.submittedAt)
  );
}

/** Returns saved prices for one item (cheapest First) */
export function getPricesByItem(item) {
  const search = String(item).trim().toLowerCase();
  return readAll()
    .filter((entry) => entry.item.toLowerCase() === search)
    .sort((a, b) => a.price - b.price);
}

/**
 * Saves one submitted price and returns the saved record.
 * Throws an Error data is not valid.
 */
export function savePrice({ item, price, store, town }) {
  const cleanItem = String(item ?? "").trim();
  const cleanStore = String(store ?? "").trim();
  const cleanTown = String(town ?? "").trim();
  const cleanPrice = Number(price);

  if (!cleanItem || !cleanStore || !cleanTown) {
    throw new Error("Item, store, and town are required.");
  }
  if (!Number.isFinite(cleanPrice) || cleanPrice <= 0) {
    throw new Error("Price must be a number greater than 0.");
  }

  const record = {
    id: createId(),
    item: cleanItem,
    price: cleanPrice,
    store: cleanStore,
    town: cleanTown,
    submittedAt: new Date().toISOString(),
  };

  writeAll([...readAll(), record]);
  return record;
}

/** Removes all of the saved prices. */
export function clearPrices() {
  localStorage.removeItem(STORAGE_KEY);
}