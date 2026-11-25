import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { fetchProducts, fetchShoppingList, saveShoppingListLocal, getStorePricesForProduct } from "../services/priceStore";
import ProductCard from "../components/ProductCard";
import SupermarketExplorer from "../components/SupermarketExplorer";
import PriceForm from "../components/PriceForm";

const CATEGORIES = ["All", "Food", "Drinks", "Household", "Personal Care"];
const CITIES = ["Nairobi", "Mombasa", "Kisumu", "Nakuru", "Eldoret"];

function Products() {
  const [products, setProducts] = useState([]);
  const [shoppingList, setShoppingList] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [city, setCity] = useState("Nairobi");
  const [sortBy, setSortBy] = useState("lowest");
  const [viewMode, setViewMode] = useState("catalog");
  const [compareModalProduct, setCompareModalProduct] = useState(null);
  const [toastMessage, setToastMessage] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadInitialData(); }, [city]);

  async function loadInitialData() {
    setLoading(true);
    try {
      const data = await fetchProducts({ town: city, per_page: 100 });
      const items = Array.isArray(data) ? data : data?.items || data?.products || [];
      setProducts(items);
    } catch (err) { console.error('Failed to load products:', err); setProducts([]); }
    const cart = await fetchShoppingList();
    setShoppingList(cart);
    setLoading(false);
  }

  async function handleAddToList(product) {
    const existingIndex = shoppingList.findIndex((item) => item.name.toLowerCase() === product.name.toLowerCase());
    let updated;
    if (existingIndex >= 0) {
      updated = shoppingList.map((item, idx) => idx === existingIndex ? { ...item, quantity: (item.quantity || 1) + 1 } : item);
    } else {
      updated = [...shoppingList, { id: product.id || `item-${Date.now()}`, name: product.name, unit: product.unit || "Standard", category: product.category || "Food", quantity: 1, avgPrice: product.price || product.avgPrice || 150, preferredStore: product.preferredStore || "" }];
    }
    setShoppingList(updated);
    await saveShoppingListLocal(updated);
    setToastMessage(`✓ Added ${product.name} to Shopping List!`);
    setTimeout(() => setToastMessage(""), 3000);
  }

  const filteredProducts = products.filter((p) => {
    const matchesCategory = category === "All" || p.category === category;
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  }).sort((a, b) => {
    const priceA = getStorePricesForProduct(a, city).sort((x, y) => x.price - y.price)[0]?.price || 0;
    const priceB = getStorePricesForProduct(b, city).sort((x, y) => x.price - y.price)[0]?.price || 0;
    if (sortBy === "lowest") return priceA - priceB;
    if (sortBy === "highest") return priceB - priceA;
    return a.name.localeCompare(b.name);
  });

  const addedNames = new Set(shoppingList.map((i) => i.name.toLowerCase()));

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-green-900 text-white rounded-2xl p-6 mb-6">
        <div>
          <span className="text-xs uppercase tracking-wider text-green-300 font-bold">Smart Shopping & Price Comparison</span>
          <h1 className="text-2xl font-extrabold mt-1">Compare Prices Across {city} Supermarkets</h1>
          <p className="text-sm text-green-100 mt-1">Search items, inspect prices at 5+ chains, or build your smart basket.</p>
        </div>
        <Link to="/shopping-list" className="bg-white text-green-900 hover:bg-green-50 font-bold px-5 py-3 rounded-xl shadow-sm transition flex items-center gap-2">
          <span>🛒 Open Smart Shopping List</span>
          <span className="bg-blue-600 text-white text-xs font-extrabold px-2.5 py-0.5 rounded-full">{shoppingList.reduce((sum, i) => sum + (i.quantity || 1), 0)}</span>
        </Link>
      </div>
      {toastMessage && <div className="fixed bottom-5 right-5 z-50 bg-blue-600 text-white px-4 py-3 rounded-xl shadow-lg text-sm font-semibold">{toastMessage}</div>}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-bold text-gray-600">📍 Select City:</span>
          {CITIES.map((c) => (
            <button key={c} type="button" onClick={() => setCity(c)} className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${city === c ? "bg-green-800 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`}>{c}</button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setViewMode("catalog")} className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${viewMode === "catalog" ? "bg-blue-600 text-white border-blue-600" : "bg-white text-gray-700 border-gray-300"}`}>🏷️ Auto Price Comparison</button>
          <button type="button" onClick={() => setViewMode("supermarkets")} className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${viewMode === "supermarkets" ? "bg-blue-600 text-white border-blue-600" : "bg-white text-gray-700 border-gray-300"}`}>🏪 Browse Supermarkets ({city})</button>
          <button type="button" onClick={() => setViewMode("submit")} className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${viewMode === "submit" ? "bg-blue-600 text-white border-blue-600" : "bg-white text-gray-700 border-gray-300"}`}>➕ Submit New Price</button>
        </div>
      </div>
      {viewMode === "submit" && <div className="mb-6"><PriceForm defaultCity={city} onSaved={(newProd) => { setProducts((prev) => [newProd, ...prev]); setViewMode("catalog"); }} /></div>}
      {viewMode === "supermarkets" && <SupermarketExplorer products={filteredProducts} city={city} onAddToList={handleAddToList} />}
      {viewMode === "catalog" && (
        <>
          <div className="bg-white border border-gray-200 rounded-xl p-4 mb-6 flex flex-wrap items-center justify-between gap-3">
            <input type="text" placeholder="Search products, e.g. maize flour, milk..." value={search} onChange={(e) => setSearch(e.target.value)} className="flex-1 min-w-[220px] bg-white border border-gray-300 rounded-lg px-3.5 py-2 text-sm" />
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => (<button key={cat} type="button" onClick={() => setCategory(cat)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${category === cat ? "bg-green-800 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`}>{cat}</button>))}
            </div>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="bg-white border border-gray-300 rounded-lg px-3 py-2 text-xs font-semibold">
              <option value="lowest">Lowest price first</option><option value="highest">Highest price first</option><option value="name">Product name (A–Z)</option>
            </select>
          </div>
          {loading ? <p className="text-center text-gray-500 py-10">Loading {city} supermarket prices...</p> : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredProducts.length > 0 ? (
                filteredProducts.map((product) => (
                  <ProductCard key={product.id || product.name} product={product} city={city} onCompare={(p) => setCompareModalProduct(p)} onAddToList={handleAddToList} isAdded={addedNames.has(product.name.toLowerCase())} />
                ))
              ) : (
                <p className="col-span-full text-center text-gray-500 py-10">
                  No submitted prices found for {city}. Be the first to submit a product price.
                </p>
              )}
            </div>
          )}
        </>
      )}
      {compareModalProduct && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <p className="text-xs font-bold text-green-700 uppercase">Price Comparison • {city}</p>
            <h2 className="text-xl font-extrabold text-gray-900 mt-0.5">{compareModalProduct.name}</h2>
            <p className="text-xs text-gray-500 mb-4">Size: {compareModalProduct.unit || "Standard"}</p>
            {(() => {
              const modalPrices = getStorePricesForProduct(compareModalProduct, city).sort((a, b) => a.price - b.price);
              const best = modalPrices[0];
              return (
                <>
                  <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-4">
                    <p className="text-xs text-gray-600">Best available price</p>
                    <p className="text-2xl font-extrabold text-green-800">KSh {best.price}</p>
                    <p className="text-xs font-semibold text-green-700">At {best.store} • 📍 {best.locations?.[0]}</p>
                  </div>
                  <h4 className="text-xs font-bold text-gray-700 uppercase mb-2">Prices & Locations by Supermarket ({city})</h4>
                  <div className="space-y-2 mb-5">
                    {modalPrices.map((sp, idx) => (
                      <div key={sp.store} className={`p-3 rounded-xl border flex items-center justify-between gap-2 ${idx === 0 ? "bg-green-50/70 border-green-300" : "bg-white border-gray-200"}`}>
                        <div>
                          <p className="text-sm font-bold text-gray-900">{sp.store}</p>
                          {idx === 0 && <span className="text-[10px] font-bold text-green-700 uppercase block">LOWEST PRICE</span>}
                          <p className="text-[11px] text-gray-500">📍 {sp.locations.slice(0, 2).join(", ")}</p>
                        </div>
                        <span className="text-sm font-extrabold text-gray-900">KSh {sp.price}</span>
                      </div>
                    ))}
                  </div>
                </>
              );
            })()}
            <div className="flex gap-2">
              <button type="button" onClick={() => { handleAddToList(compareModalProduct); setCompareModalProduct(null); }} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-xl text-sm cursor-pointer">➕ Add to Shopping List</button>
              <button type="button" onClick={() => setCompareModalProduct(null)} className="flex-1 bg-green-800 hover:bg-green-900 text-white font-semibold py-2.5 rounded-xl text-sm cursor-pointer">Done</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
export default Products;