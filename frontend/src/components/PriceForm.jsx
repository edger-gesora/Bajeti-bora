import { useState, useMemo } from "react";
import { createProduct, CITY_SUPERMARKETS } from "../services/priceStore";

const CATEGORIES = ["Food", "Drinks", "Household", "Personal Care", "Energy & Utilities"];
const REFERENCE_AVERAGES = { "jogoo maize flour": 170, "fresh milk": 68, "white sugar": 300, "cooking oil": 290, "bathing soap": 155, "laundry detergent": 230 };
const emptyForm = { name: "", unit: "", category: "Food", price: "", previous_price: "", store: "Naivas", town: "Nairobi", branch_location: "", is_essential: false };

function PriceForm({ onSaved, defaultCity = "Nairobi" }) {
  const [form, setForm] = useState({ ...emptyForm, town: defaultCity });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const cityStores = useMemo(() => CITY_SUPERMARKETS[form.town] || CITY_SUPERMARKETS.Nairobi, [form.town]);
  const selectedStoreObj = useMemo(() => cityStores.find((s) => s.name === form.store) || cityStores[0], [cityStores, form.store]);

  const priceFeedback = useMemo(() => {
    const numericPrice = Number(form.price);
    if (!form.name.trim() || !numericPrice || numericPrice <= 0) return null;
    const key = form.name.trim().toLowerCase();
    const refAvg = REFERENCE_AVERAGES[key];
    if (!refAvg) return null;
    const diffPercent = Math.round(((numericPrice - refAvg) / refAvg) * 100);
    if (diffPercent >= 20) return { type: "high", message: `⚠️ Heads up: KSh ${numericPrice} is ${diffPercent}% higher than the ${form.town} average (KSh ${refAvg}).` };
    if (diffPercent <= -15) return { type: "deal", message: `🔥 Great find! KSh ${numericPrice} is ${Math.abs(diffPercent)}% cheaper than average.` };
    return { type: "normal", message: `✓ Price normal compared to ${form.town} average (KSh ${refAvg}).` };
  }, [form.name, form.price, form.town]);

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setForm((current) => {
      const updated = { ...current, [name]: type === "checkbox" ? checked : value };
      if (name === "town") {
        const storesInNewCity = CITY_SUPERMARKETS[value] || CITY_SUPERMARKETS.Nairobi;
        updated.store = storesInNewCity[0].name;
        updated.branch_location = storesInNewCity[0].locations[0];
      }
      if (name === "store") {
        const foundStore = cityStores.find((s) => s.name === value);
        updated.branch_location = foundStore ? foundStore.locations[0] : "";
      }
      return updated;
    });
    setError(""); setSuccess("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!form.name.trim() || !form.price) { setError("Please enter product name and current price."); return; }
    setSubmitting(true);
    try {
      const payload = { ...form, price: Number(form.price), previous_price: form.previous_price ? Number(form.previous_price) : null };
      const created = await createProduct(payload);
      setSuccess(`Saved ${form.name} at ${form.store} (${form.town})!`);
      setForm({ ...emptyForm, town: form.town });
      if (onSaved) onSaved(created || payload);
    } catch (err) { setError(err.message || "Could not save price."); } finally { setSubmitting(false); }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
      <h3 className="text-lg font-bold text-gray-900 mb-1">Submit a Supermarket Price</h3>
      <p className="text-xs text-gray-500 mb-4">Help shoppers in {form.town} find real deals.</p>
      {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-lg mb-3">{error}</div>}
      {success && <div className="bg-green-50 border border-green-200 text-green-800 text-sm p-3 rounded-lg mb-3">{success}</div>}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">City / Town</label>
          <select name="town" value={form.town} onChange={handleChange} className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm">
            <option value="Nairobi">Nairobi</option><option value="Mombasa">Mombasa</option><option value="Kisumu">Kisumu</option><option value="Nakuru">Nakuru</option><option value="Eldoret">Eldoret</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Supermarket</label>
          <select name="store" value={form.store} onChange={handleChange} className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm">
            {cityStores.map((s) => (<option key={s.name} value={s.name}>{s.name}</option>))}
          </select>
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-gray-700 mb-1">Branch Location in {form.town}</label>
          <select name="branch_location" value={form.branch_location || selectedStoreObj?.locations?.[0] || ""} onChange={handleChange} className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm">
            {(selectedStoreObj?.locations || []).map((loc) => (<option key={loc} value={loc}>{loc}</option>))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Product Name</label>
          <input type="text" name="name" placeholder="e.g. Jogoo Maize Flour" value={form.name} onChange={handleChange} className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Size / Unit</label>
          <input type="text" name="unit" placeholder="e.g. 2kg, 1L" value={form.unit} onChange={handleChange} className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Category</label>
          <select name="category" value={form.category} onChange={handleChange} className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm">
            {CATEGORIES.map((cat) => (<option key={cat} value={cat}>{cat}</option>))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Current Price (KSh)</label>
          <input type="number" name="price" placeholder="e.g. 165" value={form.price} onChange={handleChange} className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm" />
        </div>
      </div>
      {priceFeedback && <div className={`mt-3 p-3 rounded-lg text-xs font-medium border ${priceFeedback.type === "high" ? "bg-amber-50 border-amber-300 text-amber-900" : "bg-green-50 border-green-300 text-green-900"}`}>{priceFeedback.message}</div>}
      <div className="mt-4 flex items-center justify-between">
        <label className="flex items-center gap-2 text-xs text-gray-700 cursor-pointer">
          <input type="checkbox" name="is_essential" checked={form.is_essential} onChange={handleChange} /> Mark as Kenyan household essential
        </label>
        <button type="submit" disabled={submitting} className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2 rounded-lg cursor-pointer">
          {submitting ? "Saving..." : "Submit Price"}
        </button>
      </div>
    </form>
  );
}
export default PriceForm;