import React from "react";
import { getStorePricesForProduct } from "../services/priceStore";

function ProductCard({ product, city = "Nairobi", onCompare, onAddToList, isAdded }) {
  const storePrices = getStorePricesForProduct(product, city);
  const sortedPrices = [...storePrices].sort((a, b) => a.price - b.price);
  const lowest = sortedPrices[0];
  const highest = sortedPrices[sortedPrices.length - 1];
  const prevPrice = Number(product.previous_price || product.avgPrice || highest?.price || lowest.price);
  const priceDiff = prevPrice - lowest.price;
  const isPriceDrop = priceDiff > 0;
  const isTrendingUp = Number(product.previous_price) > 0 && lowest.price > Number(product.previous_price);

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="bg-green-700 text-white text-xs font-semibold px-2.5 py-1 rounded-full">🔥 Best price</span>
          {isPriceDrop ? (
            <span className="bg-amber-100 text-amber-900 text-xs font-semibold px-2.5 py-1 rounded-full">📉 Save KSh {priceDiff}</span>
          ) : isTrendingUp ? (
            <span className="bg-red-100 text-red-800 text-xs font-semibold px-2.5 py-1 rounded-full">📈 Trending Up</span>
          ) : null}
        </div>
        <div className="flex items-start justify-between gap-2 mb-3">
          <div>
            <h3 className="text-base font-bold text-gray-900">{product.name}</h3>
            <p className="text-xs text-gray-500 mt-0.5">Size: {product.unit || "Standard"}</p>
          </div>
          <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded border border-gray-200">{product.category || "Food"}</span>
        </div>
        <div className="bg-green-50 border border-green-100 rounded-lg p-3 mb-4">
          <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
            <span>Lowest available price</span>
            <span className="font-semibold text-green-800">{lowest.store}</span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-xl font-extrabold text-green-800">KSh {lowest.price}</span>
            {prevPrice > lowest.price && <span className="text-xs text-gray-400 line-through">Was KSh {prevPrice}</span>}
          </div>
          <p className="text-[11px] text-gray-500 mt-1 truncate">📍 {lowest.locations?.[0]}</p>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <button type="button" onClick={() => onCompare && onCompare(product)} className="w-full bg-green-800 hover:bg-green-900 text-white text-sm font-semibold py-2 px-3 rounded-lg transition cursor-pointer">
          Compare Prices ({storePrices.length} Shops)
        </button>
        <button type="button" onClick={() => onAddToList && onAddToList(product)} className={`w-full text-sm font-semibold py-2 px-3 rounded-lg border transition cursor-pointer ${isAdded ? "bg-blue-50 border-blue-300 text-blue-700" : "bg-white border-blue-600 text-blue-600 hover:bg-blue-50"}`}>
          {isAdded ? "✓ Added to Shopping List" : "➕ Add to My List"}
        </button>
      </div>
    </div>
  );
}
export default ProductCard;