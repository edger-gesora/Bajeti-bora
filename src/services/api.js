const BASE_URL = "https://api.worldbank.org/v2";

export async function getInflation(signal) {
  const url = `${BASE_URL}/country/KE/indicator/FP.CPI.TOTL.ZG?format=json&per_page=100`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);

  const json = await res.json();
  const rows = json[1];
  if (!Array.isArray(rows)) throw new Error("No inflation data returned");

  return rows
    .filter((row) => row.value !== null)
    .map((row) => ({ date: row.date, value: row.value }))
    .sort((a, b) => Number(a.date) - Number(b.date));
}