import { useState } from "react";

const emptyForm = { item: "", price: "", store: "", town: "", category: "Food" };

function PriceForm({ onSaved }) {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setError("");
    setSuccess("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    try {
      // Retrieve the JWT token from local storage
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");

      // Map form fields to match the backend Product model
      const payload = {
        name: form.item,
        price: parseFloat(form.price),
        store: form.store,
        town: form.town,
        category: form.category,
      };

      const response = await fetch("http://localhost:5000/api/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      // Check if the backend responded with 201 Created
      if (!response.ok) {
        throw new Error(data.error || data.message || "Failed to save product");
      }

      setForm(emptyForm);
      setSuccess(`Saved: ${data.name} at ${data.store}, ${data.town}.`);
      
      // Update the Dashboard list instantly
      if (onSaved) {
        onSaved(data);
      }
    } catch (err) {
      setError(err.message);
    }
  }

  const inputClass =
    "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm " +
    "focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-700/30";
  const labelClass = "mb-1 block text-sm font-medium text-gray-700";

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-md space-y-4 rounded-xl bg-white p-6 shadow"
    >
      <h2 className="text-lg font-semibold text-gray-900">Submit a price</h2>

      <div>
        <label htmlFor="item" className={labelClass}>
          Item Name
        </label>
        <input
          id="item"
          name="item"
          type="text"
          value={form.item}
          onChange={handleChange}
          placeholder="e.g. Rice 2kg"
          className={inputClass}
          required
        />
      </div>

      <div>
        <label htmlFor="category" className={labelClass}>
          Category
        </label>
        <input
          id="category"
          name="category"
          type="text"
          value={form.category}
          onChange={handleChange}
          placeholder="e.g. Food"
          className={inputClass}
          required
        />
      </div>

      <div>
        <label htmlFor="price" className={labelClass}>
          Price (KSh)
        </label>
        <input
          id="price"
          name="price"
          type="number"
          min="1"
          step="any"
          value={form.price}
          onChange={handleChange}
          placeholder="e.g. 210"
          className={inputClass}
          required
        />
      </div>

      <div>
        <label htmlFor="store" className={labelClass}>
          Store
        </label>
        <input
          id="store"
          name="store"
          type="text"
          value={form.store}
          onChange={handleChange}
          placeholder="e.g. Naivas"
          className={inputClass}
          required
        />
      </div>

      <div>
        <label htmlFor="town" className={labelClass}>
          Town
        </label>
        <input
          id="town"
          name="town"
          type="text"
          value={form.town}
          onChange={handleChange}
          placeholder="e.g. Nairobi"
          className={inputClass}
          required
        />
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
      {success && (
        <p role="status" className="text-sm text-green-700">
          {success}
        </p>
      )}

      <button
        type="submit"
        className="w-full rounded-lg bg-green-800 px-4 py-2 text-sm font-semibold text-white hover:bg-green-900"
      >
        Save price
      </button>
    </form>
  );
}

export default PriceForm;