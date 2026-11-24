import React, { useState, useMemo } from "react";
import { calculateCheapestCombination } from "../services/priceStore";

function CheapestShopCombo({ items = [], allProducts = [], city = "Nairobi" }) {
  const [shoppingMode, setShoppingMode] = useState("split");
  const [selectedSingleStoreName, setSelectedSingleStoreName] = useState("");
  const [budgetLimit, setBudgetLimit] = useState(2500);
  const [copiedToast, setCopiedToast] = useState(false);

  const result = useMemo(() => calculateCheapestCombination(items, allProducts, city), [items, allProducts, city]);

  if (!items || items.length === 0) {
    return <div className="bg-white border border-gray-200 rounded-xl p-6 text-center text-gray-500">Add items to your shopping list to compare supermarkets in {city}.</div>;
  }

  const activeSingleStore = result.allSingleStores.find((s) => s.store === selectedSingleStoreName) || result.bestSingleStore;
  const activeTotal = shoppingMode === "split" ? result.splitTotal : activeSingleStore?.total || 0;
  const budgetRatio = budgetLimit > 0 ? Math.min(100, Math.round((activeTotal / budgetLimit) * 100)) : 0;
  const isOverBudget = activeTotal > budgetLimit;
  const isNearBudget = !isOverBudget && budgetRatio >= 80;

  function handleCopyWhatsAppSummary() {
    const lines = [`🛒 *My Bajeti Bora Shopping Plan (${city})*`, shoppingMode === "split" ? `Mode: Smart Split-Store (Save KSh ${result.savings})` : `Mode: Single Supermarket (${activeSingleStore?.store})`, ""];
    if (shoppingMode === "split") {
      result.splitPlan.forEach((group) => {
        lines.push(`🏪 *${group.store}* (📍 ${group.locations?.[0]})`);
        group.items.forEach((it) => { lines.push(`  • ${it.name} x${it.quantity} — KSh ${it.cheapestSubtotal}`); });
        lines.push(`  Subtotal: KSh ${group.storeSubtotal}\n`);
      });
    } else if (activeSingleStore) {
      lines.push(`🏪 *${activeSingleStore.store}* (📍 ${activeSingleStore.locations?.[0]})`);
      activeSingleStore.breakdown.forEach((it) => { lines.push(`  • ${it.name} x${it.quantity} — KSh ${it.subtotal}`); });
    }
    lines.push(`💰 *Grand Total: KSh ${activeTotal}*`);
    navigator.clipboard.writeText(lines.join("\n"));
    setCopiedToast(true);
    setTimeout(() => setCopiedToast(false), 3000);
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
      <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-green-900">🛒 {city} Cheapest Supermarket Plan</h3>
            {result.savings > 0 ? (
              <p className="text-sm text-green-800 mt-1">🎉 Splitting across cheapest shops saves you <strong>KSh {result.savings}</strong> vs buying at <strong>{result.bestSingleStore?.store}</strong>!</p>
            ) : (
              <p className="text-sm text-green-800 mt-1">✓ <strong>{result.bestSingleStore?.store}</strong> gives you the lowest overall price.</p>
            )}
          </div>
          {result.savings > 0 && <span className="bg-green-700 text-white text-xs font-bold px-3 py-1.5 rounded-full">SAVE KSh {result.savings}</span>}
        </div>
      </div>
      <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 mb-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <label className="text-xs font-semibold text-gray-700">🎯 Your Shopping Budget (KSh):</label>
          <input type="number" value={budgetLimit} onChange={(e) => setBudgetLimit(Math.max(0, Number(e.target.value)))} className="w-32 bg-white border border-gray-300 rounded-lg px-2.5 py-1 text-sm font-bold text-right" />
        </div>
        <div className="w-full bg-gray-200 h-3 rounded-full overflow-hidden mb-2">
          <div className={`h-full transition-all duration-300 ${isOverBudget ? "bg-red-600" : isNearBudget ? "bg-amber-500" : "bg-blue-600"}`} style={{ width: `${budgetRatio}%` }} />
        </div>
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-gray-700">Basket Total: KSh {activeTotal} ({budgetRatio}% of budget)</span>
          {isOverBudget ? <span className="text-red-700 font-semibold">⚠️ Over budget by KSh {activeTotal - budgetLimit}!</span> : <span className="text-green-700 font-semibold">✓ Within budget</span>}
        </div>
      </div>
      <div className="flex flex-wrap gap-2 mb-5">
        <button type="button" onClick={() => setShoppingMode("split")} className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-semibold border transition cursor-pointer ${shoppingMode === "split" ? "bg-blue-600 text-white border-blue-600" : "bg-white text-gray-700 border-gray-300"}`}>
          ⚡ Smart Split-Store (KSh {result.splitTotal})
        </button>
        <button type="button" onClick={() => setShoppingMode("single")} className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-semibold border transition cursor-pointer ${shoppingMode === "single" ? "bg-blue-600 text-white border-blue-600" : "bg-white text-gray-700 border-gray-300"}`}>
          🏬 Single Supermarket (KSh {activeSingleStore?.total})
        </button>
      </div>
      {shoppingMode === "split" && (
        <div className="space-y-4">
          {result.splitPlan.map((group) => (
            <div key={group.store} className="border border-gray-200 rounded-xl p-4">
              <div className="flex items-center justify-between mb-1">
                <h4 className="font-bold text-gray-900">🏪 {group.store}</h4>
                <span className="font-bold text-green-800 text-sm">Subtotal: KSh {group.storeSubtotal}</span>
              </div>
              <p className="text-xs text-gray-500 mb-3">📍 Branches in {city}: {group.locations.join(" • ")}</p>
              <ul className="divide-y divide-gray-100 text-sm">
                {group.items.map((it) => (
                  <li key={it.name} className="py-1.5 flex justify-between">
                    <span>{it.name} <span className="text-gray-400">x{it.quantity}</span></span>
                    <span className="font-semibold">KSh {it.cheapestSubtotal}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
      {shoppingMode === "single" && (
        <div>
          <p className="text-xs text-gray-600 mb-2 font-medium">Click a supermarket in {city}:</p>
          <div className="flex flex-wrap gap-2 mb-4">
            {result.allSingleStores.map((st, idx) => (
              <button key={st.store} type="button" onClick={() => setSelectedSingleStoreName(st.store)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${activeSingleStore?.store === st.store ? "bg-green-800 text-white border-green-800" : "bg-gray-50 text-gray-700 border-gray-200"}`}>
                {st.store} — KSh {st.total} {idx === 0 ? "(Cheapest)" : ""}
              </button>
            ))}
          </div>
          {activeSingleStore && (
            <div className="border border-gray-200 rounded-xl p-4">
              <div className="flex items-center justify-between mb-1">
                <h4 className="font-bold text-gray-900">🏬 {activeSingleStore.store}</h4>
                <span className="font-bold text-green-800">Total: KSh {activeSingleStore.total}</span>
              </div>
              <p className="text-xs text-gray-500 mb-3">📍 Where to go: {activeSingleStore.locations.join(" • ")}</p>
              <ul className="divide-y divide-gray-100 text-sm">
                {activeSingleStore.breakdown.map((it) => (
                  <li key={it.name} className="py-1.5 flex justify-between">
                    <span>{it.name} <span className="text-gray-400">x{it.quantity}</span></span>
                    <span className="font-semibold">KSh {it.subtotal}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
      <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between">
        <span className="text-xs text-gray-500">{copiedToast ? "✅ Copied plan to clipboard!" : "Ready to shop?"}</span>
        <button type="button" onClick={handleCopyWhatsAppSummary} className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-lg cursor-pointer">
          📲 Copy List for WhatsApp
        </button>
      </div>
    </div>
  );
}
export default CheapestShopCombo;