import React, { useState } from "react";
import { CITY_SUPERMARKETS, getStorePricesForProduct } from "../services/priceStore";

function SupermarketExplorer({ products = [], city = "Nairobi", onAddToList }) {
  const stores = CITY_SUPERMARKETS[city] || CITY_SUPERMARKETS.Nairobi;
  const [selectedStore, setSelectedStore] = useState(stores[0]?.name || "Naivas");
  const activeStoreObj = stores.find((s) => s.name === selectedStore) || stores[0];

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm mb-6">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <h3 className="text-lg font-bold text-gray-900">🏪 Browse Supermarkets in {city} ({stores.length} Chains)</h3>
          <p className="text-xs text-gray-500">Click a supermarket to inspect prices and view branch locations.</p>
        </div>
        <span className="text-xs bg-blue-50 text-blue-700 font-semibold px-3 py-1 rounded-full">{stores.length} Supermarkets</span>
      </div>
      <div className="flex flex-wrap gap-2 mb-4">
        {stores.map((store) => (
          <button key={store.name} type="button" onClick={() => setSelectedStore(store.name)} className={`px-3.5 py-2 rounded-lg text-sm font-semibold border transition cursor-pointer ${activeStoreObj?.name === store.name ? "bg-green-800 text-white border-green-800 shadow-sm" : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"}`}>
            {store.name}
          </button>
        ))}
      </div>
      {activeStoreObj && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-3.5 mb-4">
          <p className="text-xs font-bold text-green-900 mb-1">📍 {activeStoreObj.name} Branch Locations in {city}:</p>
          <div className="flex flex-wrap gap-1.5">
            {activeStoreObj.locations.map((branch) => (<span key={branch} className="bg-white text-green-900 border border-green-200 text-xs px-2.5 py-0.5 rounded-full">{branch}</span>))}
          </div>
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {products.map((prod) => {
          const allPrices = getStorePricesForProduct(prod, city);
          const thisStorePrice = allPrices.find((p) => p.store === activeStoreObj?.name);
          const lowestOverall = [...allPrices].sort((a, b) => a.price - b.price)[0];
          const isCheapestHere = thisStorePrice?.price === lowestOverall?.price;
          return (
            <div key={prod.id || prod.name} className="border border-gray-200 rounded-lg p-3 flex items-center justify-between gap-2 hover:border-blue-300 transition">
              <div>
                <p className="text-sm font-bold text-gray-900">{prod.name}</p>
                <p className="text-xs text-gray-500">{prod.unit || "Standard"} • <span className="font-bold text-green-800">KSh {thisStorePrice?.price}</span></p>
                {isCheapestHere ? <span className="inline-block mt-1 text-[10px] bg-green-100 text-green-800 font-bold px-2 py-0.5 rounded">🔥 Lowest in {city}</span> : <span className="inline-block mt-1 text-[10px] text-gray-500">Cheapest at {lowestOverall?.store} (KSh {lowestOverall?.price})</span>}
              </div>
              <button type="button" onClick={() => onAddToList && onAddToList({ ...prod, preferredStore: activeStoreObj?.name, price: thisStorePrice?.price })} className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg shrink-0 cursor-pointer">
                + Add
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
export default SupermarketExplorer;