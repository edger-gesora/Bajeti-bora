import { apiGet, apiPost, apiPut, apiDelete } from "./api";

export const CITY_SUPERMARKETS = {
  Nairobi: [
    { name: "Naivas", locations: ["CBD (Ronald Ngala / Moi Ave)", "Westlands (Sarit / Waiyaki Way)", "Kilimani (Prestige)", "Eastlands (Donholm / Greenspan)", "Karen (Waterfront)"] },
    { name: "Quickmart", locations: ["CBD (Tom Mboya)", "Westlands (Pioneer)", "Kilimani (Argwings Kodhek)", "Eastlands (Buruburu / Embakasi)", "Roysambu (TRM Drive)"] },
    { name: "Carrefour", locations: ["Westlands (Sarit Centre)", "Kilimani (Yaya Centre)", "Karen (The Hub)", "Thika Road (TRM)", "Mombasa Road (Two Rivers)"] },
    { name: "Chandarana Foodplus", locations: ["Westlands (ABC Place)", "Kilimani (Adlife Plaza)", "Karen (Crossroads)", "Lavington (Lavington Mall)", "Muthaiga"] },
    { name: "Cleanshelf", locations: ["CBD (Kimathi St)", "Kilimani (Hurlingham)", "Ruaka", "Rongai", "Lang'ata"] },
    { name: "Eastmatt", locations: ["CBD (Tom Mboya / Mfangano)", "Eastlands (Umoja)", "Kiserian", "Kitengela"] },
    { name: "Magunas", locations: ["CBD (Ronald Ngala)", "Eastlands (Jogoo Rd)", "Thika Road (Kahawa Sukari)", "Ruiru"] },
  ],
  Mombasa: [
    { name: "Naivas", locations: ["Nyali Centre", "Mombasa CBD (Nkrumah Rd)", "Bamburi", "Likoni", "Diani"] },
    { name: "Quickmart", locations: ["Nyali (Mall Road)", "Mombasa CBD (Digo Rd)", "Miritini", "Kisauni"] },
    { name: "Carrefour", locations: ["City Mall Nyali", "Saba Saba"] },
    { name: "Chandarana Foodplus", locations: ["Nyali (Links Rd)", "Bamburi"] },
    { name: "Uchumi", locations: ["Aga Khan Road", "Mombasa CBD"] },
    { name: "Sharif Emporium", locations: ["Mombasa CBD (Haile Selassie Rd)", "Majengo"] },
  ],
  Kisumu: [
    { name: "Naivas", locations: ["Kisumu CBD (Oginga Odinga St)", "Mega City Mall (Nairobi Rd)", "Simba Club Area"] },
    { name: "Quickmart", locations: ["Kisumu CBD (Kenyatta Highway)", "Tivoli Centre", "Kondele"] },
    { name: "Carrefour", locations: ["United Mall (Jomo Kenyatta Highway)"] },
    { name: "Chandarana Foodplus", locations: ["West End Mall (Achieng Oneko Rd)"] },
    { name: "Khetias", locations: ["Kisumu CBD (Oginga Odinga St)", "Kondele Bypass"] },
    { name: "Shivling", locations: ["Kisumu CBD (Accra St)", "Polytechnic Rd"] },
  ],
  Nakuru: [
    { name: "Naivas", locations: ["Nakuru CBD (Kenyatta Ave)", "Westside Mall", "Highway Mall"] },
    { name: "Quickmart", locations: ["Nakuru CBD (Geoffrey Kamau Way)", "Pipeline", "Milimani"] },
    { name: "Crescat / Gilani's", locations: ["Nakuru CBD (Lake Road)", "Industrial Area"] },
    { name: "Magunas", locations: ["Nakuru CBD (Biashara St)", "Section 58"] },
    { name: "Eastmatt", locations: ["Nakuru CBD (Kenyatta Ave)", "Free Area"] },
    { name: "Starmart", locations: ["Nakuru CBD (Eros)", "Subukia Road"] },
  ],
  Eldoret: [
    { name: "Naivas", locations: ["Eldoret CBD (Uganda Rd)", "Rivatex Area", "Annex"] },
    { name: "Quickmart", locations: ["Eldoret CBD (Kenyatta St)", " Zion Mall"] },
    { name: "Rupa's Mall Supermarket", locations: ["Rupa's Mall (Malaba Rd)"] },
    { name: "Bata / Khetias", locations: ["Eldoret CBD (Oginga Odinga St)", "Maili Tisa"] },
    { name: "Wareng Supermarket", locations: ["Eldoret CBD (Standard St)", "Kapsabet Road"] },
    { name: "Shoppers", locations: ["Eldoret CBD (Uganda Rd)", "Elgon View"] },
  ],
};

export const SUGGESTED_KENYAN_ESSENTIALS = [
  { id: "ess-1", name: "Jogoo Maize Flour", unit: "2kg", category: "Food", quantity: 2, avgPrice: 175 },
  { id: "ess-2", name: "Fresh Milk", unit: "1L", category: "Drinks", quantity: 3, avgPrice: 70 },
  { id: "ess-3", name: "White Sugar", unit: "2kg", category: "Food", quantity: 1, avgPrice: 310 },
  { id: "ess-4", name: "Cooking Oil", unit: "1L", category: "Food", quantity: 1, avgPrice: 300 },
  { id: "ess-5", name: "Bathing Soap", unit: "Pack of 3", category: "Personal Care", quantity: 1, avgPrice: 160 },
  { id: "ess-6", name: "Laundry Detergent", unit: "1kg", category: "Household", quantity: 1, avgPrice: 240 },
];

export async function fetchProducts(filters = {}) {
  const params = new URLSearchParams();
  if (filters.search) params.append("q", filters.search);
  if (filters.category && filters.category !== "All") params.append("category", filters.category);
  if (filters.town) params.append("town", filters.town);
  params.append("per_page", filters.per_page || 100);
  return apiGet(`/products?${params.toString()}`);
}

export async function createProduct(productData) { return apiPost("/products", productData); }
export async function updateProduct(id, updates) { return apiPut(`/products/${id}`, updates); }
export async function deleteProduct(id) { return apiDelete(`/products/${id}`); }

const LOCAL_CART_KEY = "bajeti_bora_shopping_list";

export async function fetchShoppingList() {
  try {
    const res = await apiGet("/shopping-list");
    if (Array.isArray(res)) return res;
    if (res && Array.isArray(res.items)) return res.items;
  } catch (err) {}
  const saved = localStorage.getItem(LOCAL_CART_KEY);
  return saved ? JSON.parse(saved) : [];
}

export async function saveShoppingListLocal(items) {
  localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(items));
  return items;
}

export async function loadSuggestedShoppingList() {
  try { await apiPost("/shopping-list/suggested", {}); } catch (err) {}
  const current = await fetchShoppingList();
  const existingNames = new Set(current.map((item) => item.name.toLowerCase()));
  const toAdd = SUGGESTED_KENYAN_ESSENTIALS.filter((ess) => !existingNames.has(ess.name.toLowerCase()));
  const updated = [...current, ...toAdd];
  await saveShoppingListLocal(updated);
  return updated;
}

export function getStorePricesForProduct(product, city = "Nairobi") {
  const stores = CITY_SUPERMARKETS[city] || CITY_SUPERMARKETS.Nairobi;
  const basePrice = Number(product.price || product.avgPrice || 150);
  if (Array.isArray(product.store_prices) && product.store_prices.length > 0) {
    return product.store_prices.map((sp) => {
      const storeMeta = stores.find((s) => s.name.toLowerCase() === sp.store.toLowerCase());
      return { store: sp.store, price: Number(sp.price), locations: storeMeta ? storeMeta.locations : [`${city} Main Branch`] };
    });
  }
  const offsets = [-8, 0, 10, 15, -2, 5, 12];
  return stores.map((s, idx) => {
    const offset = offsets[idx % offsets.length];
    const computedPrice = Math.max(20, Math.round((basePrice + offset) / 5) * 5);
    return { store: s.name, price: computedPrice, locations: s.locations };
  });
}

export function calculateCheapestCombination(shoppingItems, allProducts = [], city = "Nairobi") {
  const stores = CITY_SUPERMARKETS[city] || CITY_SUPERMARKETS.Nairobi;
  if (!shoppingItems || shoppingItems.length === 0) {
    return { bestSingleStore: null, allSingleStores: [], splitPlan: [], splitTotal: 0, singleStoreTotal: 0, savings: 0 };
  }
  const resolvedItems = shoppingItems.map((item) => {
    const matched = allProducts.find((p) => p.name.toLowerCase() === item.name.toLowerCase());
    const sourceProduct = matched || item;
    const storePrices = getStorePricesForProduct(sourceProduct, city);
    const qty = Number(item.quantity || 1);
    const sorted = [...storePrices].sort((a, b) => a.price - b.price);
    const cheapestForItem = sorted[0];
    return { ...item, quantity: qty, storePrices, cheapestStore: cheapestForItem.store, cheapestUnitPrice: cheapestForItem.price, cheapestLocations: cheapestForItem.locations, cheapestSubtotal: cheapestForItem.price * qty };
  });
  const allSingleStores = stores.map((storeObj) => {
    let total = 0;
    const breakdown = resolvedItems.map((item) => {
      const found = item.storePrices.find((sp) => sp.store === storeObj.name);
      const unitPrice = found ? found.price : item.cheapestUnitPrice;
      const subtotal = unitPrice * item.quantity;
      total += subtotal;
      return { name: item.name, unit: item.unit || "", quantity: item.quantity, unitPrice, subtotal };
    });
    return { store: storeObj.name, locations: storeObj.locations, total, breakdown };
  }).sort((a, b) => a.total - b.total);
  const bestSingleStore = allSingleStores[0];
  const splitTotal = resolvedItems.reduce((sum, item) => sum + item.cheapestSubtotal, 0);
  const groupedByStore = {};
  resolvedItems.forEach((item) => {
    if (!groupedByStore[item.cheapestStore]) {
      groupedByStore[item.cheapestStore] = { store: item.cheapestStore, locations: item.cheapestLocations, storeSubtotal: 0, items: [] };
    }
    groupedByStore[item.cheapestStore].items.push(item);
    groupedByStore[item.cheapestStore].storeSubtotal += item.cheapestSubtotal;
  });
  const splitPlan = Object.values(groupedByStore);
  const singleStoreTotal = bestSingleStore ? bestSingleStore.total : splitTotal;
  const savings = Math.max(0, singleStoreTotal - splitTotal);
  return { bestSingleStore, allSingleStores, splitPlan, splitTotal, singleStoreTotal, savings };
}