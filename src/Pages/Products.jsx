import { useState, useEffect } from "react";
import {
  fetchProducts,
  deleteProduct,
  addShoppingListItem,
} from "../services/priceStore";
import PriceForm from "../components/PriceForm";
import ProductCard from "../components/products/ProductCard";

const CATEGORIES = [
  "",
  "Food",
  "Drinks",
  "Household",
  "Personal Care",
  "Energy & Utilities",
];

function Products({ currentUser }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  // Filter states matching GET /api/products query params
  const [searchQuery, setSearchQuery] = useState("");
  const [category, setCategory] = useState("");
  const [town, setTown] = useState("");
  const [onlyEssentials, setOnlyEssentials] = useState(false);

  async function loadProducts() {
    setLoading(true);
    setError("");
    try {
      const res = await fetchProducts({
        q: searchQuery,
        category,
        town,
        essential: onlyEssentials,
      });
      // API returns paginated list { items, page, per_page, total }
      const list = res.items || res.data?.items || [];
      setProducts(list);
    } catch (err) {
      setError(err.message || "Failed to load products.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, [category, onlyEssentials]);

  function handleSearchSubmit(e) {
    e.preventDefault();
    loadProducts();
  }

  async function handleAddToList(product) {
    try {
      await addShoppingListItem({
        product_id: product.id,
        name: product.name,
        unit: product.unit || "",
        category: product.category,
        quantity: 1,
        unit_price: product.price,
        store: product.store,
      });
      setToast(`Added "${product.name}" to your shopping list!`);
      setTimeout(() => setToast(""), 3000);
    } catch (err) {
      setError(err.message || "Could not add item to shopping list.");
    }
  }

  async function handleDeleteProduct(productId) {
    try {
      await deleteProduct(productId);
      setProducts((prev) => prev.filter((p) => p.id !== productId));
    } catch (err) {
      setError(err.message || "Could not delete product.");
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Community Price Board
        </h1>
        <p className="text-sm text-gray-600">
          Compare crowd-sourced supermarket prices across Kenya and add deals to your shopping list.
        </p>
      </div>

      {toast && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm font-medium text-green-800">
          {toast}
        </div>
      )}

      {/* Search & Filter Bar */}
      <form
        onSubmit={handleSearchSubmit}
        className="grid gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:grid-cols-4"
      >
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search item (e.g. Unga, Sugar)..."
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
        >
          <option value="">All Categories</option>
          {CATEGORIES.filter(Boolean).map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>

        <input
          type="text"
          value={town}
          onChange={(e) => setTown(e.target.value)}
          placeholder="Filter by town (e.g. Nairobi)"
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
        />

        <div className="flex items-center justify-between gap-2">
          <label className="flex items-center gap-1.5 text-xs font-medium text-gray-700">
            <input
              type="checkbox"
              checked={onlyEssentials}
              onChange={(e) => setOnlyEssentials(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-blue-600"
            />
            Essentials only
          </label>

          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Search
          </button>
        </div>
      </form>

      {/* Main Content Grid: Product Cards + Submit Price Form */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {loading ? (
            <p className="text-sm text-gray-500">Loading prices...</p>
          ) : error ? (
            <p className="text-sm text-red-600">{error}</p>
          ) : products.length === 0 ? (
            <div className="rounded-xl border border-gray-200 bg-white p-8 text-center">
              <p className="text-sm text-gray-600">
                No product prices found matching your filters.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  currentUser={currentUser}
                  onAddToShoppingList={handleAddToList}
                  onDelete={handleDeleteProduct}
                />
              ))}
            </div>
          )}
        </div>

        <div>
          <PriceForm onSaved={() => loadProducts()} />
        </div>
      </div>
    </div>
  );
}

export default Products;