import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { fetchProducts, fetchShoppingList, saveShoppingListLocal, loadSuggestedShoppingList, SUGGESTED_KENYAN_ESSENTIALS } from "../services/priceStore";
import CheapestShopCombo from "../components/CheapestCombo";
import SupermarketExplorer from "../components/SupermarketExplorer";

const CITIES = ["Nairobi", "Mombasa", "Kisumu", "Nakuru", "Eldoret"];

function ShoppingList() {
  const [items, setItems] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [city, setCity] = useState("Nairobi");
  const [newItemName, setNewItemName] = useState("");
  const [newItemUnit, setNewItemUnit] = useState("1 unit");
  const [newItemQty, setNewItemQty] = useState(1);
  const [builderMode, setBuilderMode] = useState("auto");

  useEffect(() => { initPage(); }, [city]);

  async function initPage() {
    const savedCart = await fetchShoppingList();
    setItems(savedCart);
    try {
      const data = await fetchProducts({ town: city, per_page: 100 });
      const fetched = Array.isArray(data) ? data : data?.items || data?.products || [];
      setAllProducts(fetched.length > 0 ? fetched : SUGGESTED_KENYAN_ESSENTIALS);
    } catch (err) { setAllProducts(SUGGESTED_KENYAN_ESSENTIALS); }
  }

  async function handleLoadEssentials() {
    const updated = await loadSuggestedShoppingList();
    setItems(updated);
  }

  async function handleAddCustomItem(e) {
    e.preventDefault();
    if (!newItemName.trim()) return;
    const newItem = { id: `custom-${Date.now()}`, name: newItemName.trim(), unit: newItemUnit.trim() || "Standard", quantity: Math.max(1, Number(newItemQty)), avgPrice: 150 };
    const updated = [...items, newItem];
    setItems(updated);
    await saveShoppingListLocal(updated);
    setNewItemName(""); setNewItemUnit("1 unit"); setNewItemQty(1);
  }

  async function handleAddFromSupermarket(prod) {
    const existingIndex = items.findIndex((i) => i.name.toLowerCase() === prod.name.toLowerCase());
    let updated;
    if (existingIndex >= 0) {
      updated = items.map((item, idx) => idx === existingIndex ? { ...item, quantity: (item.quantity || 1) + 1 } : item);
    } else {
      updated = [...items, { id: prod.id || `sm-${Date.now()}`, name: prod.name, unit: prod.unit || "Standard", quantity: 1, avgPrice: prod.price || prod.avgPrice || 150, preferredStore: prod.preferredStore || "" }];
    }
    setItems(updated);
    await saveShoppingListLocal(updated);
  }

  async function handleUpdateQuantity(index, delta) {
    const updated = items.map((item, idx) => {
      if (idx !== index) return item;
      const nextQty = (item.quantity || 1) + delta;
      return nextQty > 0 ? { ...item, quantity: nextQty } : null;
    }).filter(Boolean);
    setItems(updated);
    await saveShoppingListLocal(updated);
  }

  async function handleRemoveItem(index) {
    const updated = items.filter((_, idx) => idx !== index);
    setItems(updated);
    await saveShoppingListLocal(updated);
  }

  async function handleClearAll() {
    setItems([]);
    await saveShoppingListLocal([]);
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">🛒 Smart Shopping List & Store Finder ({city})</h1>
          <p className="text-sm text-gray-600 mt-0.5">Build your basket and discover cheapest supermarkets & exact branch locations across 5+ chains.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {CITIES.map((c) => (
            <button key={c} type="button" onClick={() => setCity(c)} className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${city === c ? "bg-green-800 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`}>📍 {c}</button>
          ))}
          <Link to="/products" className="bg-white border border-gray-300 hover:bg-gray-50 text-gray-800 text-xs font-bold px-4 py-2 rounded-lg">← Back to Product Catalog</Link>
        </div>
      </div>
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-blue-950">How would you like to shop today?</p>
          <p className="text-xs text-blue-800">Switch between automatic best-price calculation or browsing supermarkets manually.</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => setBuilderMode("auto")} className={`px-4 py-2 rounded-lg text-xs font-bold cursor-pointer ${builderMode === "auto" ? "bg-blue-600 text-white" : "bg-white text-blue-700 border border-blue-300"}`}>⚡ Auto-Generate Cheapest Plan</button>
          <button type="button" onClick={() => setBuilderMode("manual")} className={`px-4 py-2 rounded-lg text-xs font-bold cursor-pointer ${builderMode === "manual" ? "bg-blue-600 text-white" : "bg-white text-blue-700 border border-blue-300"}`}>🏪 Pick Supermarkets Manually ({city})</button>
        </div>
      </div>
      {builderMode === "manual" && <SupermarketExplorer products={allProducts} city={city} onAddToList={handleAddFromSupermarket} />}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-gray-900">Your Items ({items.length})</h2>
              {items.length > 0 && <button type="button" onClick={handleClearAll} className="text-xs text-red-600 hover:underline font-semibold cursor-pointer">Clear All</button>}
            </div>
            <button type="button" onClick={handleLoadEssentials} className="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold py-2.5 px-4 rounded-lg mb-4 transition cursor-pointer">
              📦 Load Kenyan Essentials (Unga, Milk, Sugar)
            </button>
            <form onSubmit={handleAddCustomItem} className="space-y-2 mb-4 pb-4 border-b border-gray-100">
              <input type="text" placeholder="Add item (e.g. Cooking Oil)..." value={newItemName} onChange={(e) => setNewItemName(e.target.value)} className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm" />
              <div className="flex gap-2">
                <input type="text" placeholder="Size (e.g. 2kg)" value={newItemUnit} onChange={(e) => setNewItemUnit(e.target.value)} className="flex-1 bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm" />
                <input type="number" min="1" value={newItemQty} onChange={(e) => setNewItemQty(e.target.value)} className="w-20 bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm" />
                <button type="submit" className="bg-green-800 hover:bg-green-900 text-white text-sm font-semibold px-4 py-2 rounded-lg cursor-pointer">Add</button>
              </div>
            </form>
            {items.length === 0 ? <p className="text-xs text-gray-500 text-center py-6">Your basket is empty. Click "Load Kenyan Essentials" above or add an item!</p> : (
              <ul className="divide-y divide-gray-100">
                {items.map((item, idx) => (
                  <li key={`${item.name}-${idx}`} className="py-3 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-gray-900">{item.name}</p>
                      <p className="text-xs text-gray-500">{item.unit} {item.preferredStore ? `• Picked at ${item.preferredStore}` : ""}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={() => handleUpdateQuantity(idx, -1)} className="w-7 h-7 rounded-md bg-gray-100 hover:bg-gray-200 font-bold text-gray-700 cursor-pointer">-</button>
                      <span className="text-sm font-bold w-6 text-center">{item.quantity || 1}</span>
                      <button type="button" onClick={() => handleUpdateQuantity(idx, 1)} className="w-7 h-7 rounded-md bg-gray-100 hover:bg-gray-200 font-bold text-gray-700 cursor-pointer">+</button>
                      <button type="button" onClick={() => handleRemoveItem(idx)} className="ml-1 text-red-500 hover:text-red-700 text-xs font-bold px-2 py-1 cursor-pointer" title="Remove">✕</button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        <div className="lg:col-span-7">
          <CheapestShopCombo items={items} allProducts={allProducts} city={city} />
        </div>
      </div>
    </div>
  );
}
export default ShoppingList;