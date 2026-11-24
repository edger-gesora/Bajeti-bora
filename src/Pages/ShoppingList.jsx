import { useState, useEffect } from "react";
import {
  fetchShoppingList,
  loadSuggestedShoppingList,
  addShoppingListItem,
  updateShoppingListItem,
  removeShoppingListItem,
  fetchProducts,
  calculateCheapestCombination,
} from "../services/priceStore";
import CheapestShopCombo from "../components/products/CheapestShopCombo";

function ShoppingList() {
  const [shoppingList, setShoppingList] = useState(null);
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Quick custom item form state
  const [newItemName, setNewItemName] = useState("");
  const [newItemQty, setNewItemQty] = useState(1);
  const [newItemPrice, setNewItemPrice] = useState("");
  const [newItemStore, setNewItemStore] = useState("");

  async function loadData() {
    setLoading(true);
    setError("");
    try {
      const [listRes, productsRes] = await Promise.all([
        fetchShoppingList(),
        fetchProducts({ per_page: 100 }),
      ]);

      setShoppingList(listRes.data || listRes);
      setAllProducts(productsRes.items || productsRes.data?.items || []);
    } catch (err) {
      setError(err.message || "Failed to load shopping list.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleLoadSuggested() {
    try {
      const updated = await loadSuggestedShoppingList();
      setShoppingList(updated.data || updated);
    } catch (err) {
      setError(err.message || "Could not load suggested essentials.");
    }
  }

  async function handleAddCustomItem(e) {
    e.preventDefault();
    if (!newItemName.trim()) return;

    try {
      const updated = await addShoppingListItem({
        name: newItemName.trim(),
        category: "Food",
        quantity: Number(newItemQty) || 1,
        unit_price: Number(newItemPrice) || 0,
        store: newItemStore.trim() || "Local Shop",
      });
      setShoppingList(updated.data || updated);
      setNewItemName("");
      setNewItemQty(1);
      setNewItemPrice("");
      setNewItemStore("");
    } catch (err) {
      setError(err.message || "Failed to add item.");
    }
  }

  async function handleToggleCheck(item) {
    try {
      const updated = await updateShoppingListItem(item.id, {
        checked: !item.checked,
      });
      setShoppingList(updated.data || updated);
    } catch (err) {
      setError(err.message || "Failed to update item.");
    }
  }

  async function handleQuantityChange(item, delta) {
    const nextQty = item.quantity + delta;
    if (nextQty < 1) return;
    try {
      const updated = await updateShoppingListItem(item.id, {
        quantity: nextQty,
      });
      setShoppingList(updated.data || updated);
    } catch (err) {
      setError(err.message || "Failed to update quantity.");
    }
  }

  async function handleRemoveItem(itemId) {
    try {
      await removeShoppingListItem(itemId);
      setShoppingList((prev) => ({
        ...prev,
        items: prev.items.filter((i) => i.id !== itemId),
      }));
    } catch (err) {
      setError(err.message || "Failed to remove item.");
    }
  }

  if (loading) {
    return <div className="p-6 text-sm text-gray-500">Loading shopping list...</div>;
  }

  const items = shoppingList?.items || [];
  const comboData = calculateCheapestCombination(items, allProducts);

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {shoppingList?.name || "My Shopping List"}
          </h1>
          <p className="text-sm text-gray-600">
            Estimated List Total:{" "}
            <span className="font-semibold text-gray-900">
              KSh {(shoppingList?.total_estimated_cost || 0).toLocaleString()}
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={handleLoadSuggested}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Load Suggested Essentials
        </button>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {/* Add Custom Item Form */}
      <form
        onSubmit={handleAddCustomItem}
        className="grid gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:grid-cols-5"
      >
        <input
          type="text"
          value={newItemName}
          onChange={(e) => setNewItemName(e.target.value)}
          placeholder="Item name (e.g. Sugar 2kg)"
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm sm:col-span-2"
          required
        />
        <input
          type="number"
          min="1"
          value={newItemQty}
          onChange={(e) => setNewItemQty(e.target.value)}
          placeholder="Qty"
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm"
        />
        <input
          type="number"
          min="0"
          step="any"
          value={newItemPrice}
          onChange={(e) => setNewItemPrice(e.target.value)}
          placeholder="Est. Price (KSh)"
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Add Item
        </button>
      </form>

      {/* Active Shopping List Items */}
      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        {items.length === 0 ? (
          <p className="p-6 text-center text-sm text-gray-500">
            Your list is empty. Click "Load Suggested Essentials" or add items above.
          </p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-4 p-4"
              >
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={item.checked}
                    onChange={() => handleToggleCheck(item)}
                    className="h-4 w-4 rounded border-gray-300 text-blue-600"
                  />
                  <div>
                    <p
                      className={`text-sm font-medium ${
                        item.checked ? "text-gray-400 line-through" : "text-gray-900"
                      }`}
                    >
                      {item.name} {item.unit && `(${item.unit})`}
                    </p>
                    <p className="text-xs text-gray-500">
                      {item.store || "Any Store"} • KSh {item.unit_price} each
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center rounded-lg border border-gray-200">
                    <button
                      type="button"
                      onClick={() => handleQuantityChange(item, -1)}
                      className="px-2.5 py-1 text-sm text-gray-600 hover:bg-gray-100"
                    >
                      -
                    </button>
                    <span className="px-2.5 text-sm font-medium">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => handleQuantityChange(item, 1)}
                      className="px-2.5 py-1 text-sm text-gray-600 hover:bg-gray-100"
                    >
                      +
                    </button>
                  </div>

                  <span className="w-24 text-right text-sm font-semibold text-gray-900">
                    KSh {(item.unit_price * item.quantity).toLocaleString()}
                  </span>

                  <button
                    type="button"
                    onClick={() => handleRemoveItem(item.id)}
                    className="text-xs font-medium text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Cheapest Supermarket Combination Calculator */}
      <CheapestShopCombo comboData={comboData} />
    </div>
  );
}

export default ShoppingList;