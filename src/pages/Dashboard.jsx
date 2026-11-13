import { useMemo, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

const products = [
  {
    id: 1,
    name: "Jogoo Maize Flour",
    size: "2kg",
    category: "Food",
    image: "🌽",
    lowestPrice: 165,
    previousPrice: 175,
    store: "Naivas",
    updated: "Today",
    prices: [
      { store: "Naivas", price: 165 },
      { store: "Quickmart", price: 172 },
      { store: "Carrefour", price: 180 },
      { store: "Chandarana", price: 175 },
    ],
  },
  {
    id: 2,
    name: "Cooking Oil",
    size: "1L",
    category: "Food",
    image: "🫗",
    lowestPrice: 280,
    previousPrice: 300,
    store: "Quickmart",
    updated: "Today",
    prices: [
      { store: "Quickmart", price: 280 },
      { store: "Naivas", price: 295 },
      { store: "Carrefour", price: 310 },
      { store: "Chandarana", price: 300 },
    ],
  },
  {
    id: 3,
    name: "White Sugar",
    size: "2kg",
    category: "Food",
    image: "🧂",
    lowestPrice: 290,
    previousPrice: 310,
    store: "Carrefour",
    updated: "Yesterday",
    prices: [
      { store: "Carrefour", price: 290 },
      { store: "Naivas", price: 305 },
      { store: "Quickmart", price: 310 },
      { store: "Chandarana", price: 315 },
    ],
  },
  {
    id: 4,
    name: "Fresh Milk",
    size: "1L",
    category: "Drinks",
    image: "🥛",
    lowestPrice: 65,
    previousPrice: 70,
    store: "Naivas",
    updated: "Today",
    prices: [
      { store: "Naivas", price: 65 },
      { store: "Quickmart", price: 68 },
      { store: "Carrefour", price: 72 },
    ],
  },
  {
    id: 5,
    name: "Laundry Detergent",
    size: "1kg",
    category: "Household",
    image: "🧺",
    lowestPrice: 220,
    previousPrice: 240,
    store: "Quickmart",
    updated: "Yesterday",
    prices: [
      { store: "Quickmart", price: 220 },
      { store: "Naivas", price: 235 },
      { store: "Carrefour", price: 245 },
    ],
  },
  {
    id: 6,
    name: "Bathing Soap",
    size: "Pack of 3",
    category: "Personal Care",
    image: "🧼",
    lowestPrice: 150,
    previousPrice: 160,
    store: "Carrefour",
    updated: "2 days ago",
    prices: [
      { store: "Carrefour", price: 150 },
      { store: "Naivas", price: 160 },
      { store: "Quickmart", price: 165 },
    ],
  },
];

const categories = [
  "All",
  "Food",
  "Drinks",
  "Household",
  "Personal Care",
];

const locations = ["Nairobi", "Kiambu", "Mombasa", "Kisumu", "Nakuru"];

const formatPrice = (price) =>
  `KSh ${price.toLocaleString("en-KE")}`;

function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();

  const activePage =
    location.pathname === "/compare"
      ? "Compare"
      : location.pathname === "/history"
        ? "History"
        : "Home";

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [selectedLocation, setSelectedLocation] = useState("Nairobi");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [sortBy, setSortBy] = useState("lowest");
  const [showAll, setShowAll] = useState(false);

  const filteredProducts = useMemo(() => {
    let result = products.filter((product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(search.toLowerCase()) ||
        product.store.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        category === "All" || product.category === category;

      return matchesSearch && matchesCategory;
    });

    if (sortBy === "lowest") {
      result.sort((a, b) => a.lowestPrice - b.lowestPrice);
    } else if (sortBy === "highest") {
      result.sort((a, b) => b.lowestPrice - a.lowestPrice);
    } else if (sortBy === "name") {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }

    return result;
  }, [search, category, sortBy]);

  const displayedProducts = showAll
    ? filteredProducts
    : filteredProducts.slice(0, 3);

  const recentUpdates = [...products]
    .sort((a, b) => a.lowestPrice - b.lowestPrice)
    .slice(0, 4);

  const totalSavings = products.reduce(
    (total, product) =>
      total + Math.max(0, product.previousPrice - product.lowestPrice),
    0
  );

  const navigateToPage = (page) => {
    const routes = {
      Home: "/",
      Compare: "/compare",
      History: "/history",
    };

    navigate(routes[page]);
    setSearch("");
    setCategory("All");
    setShowAll(true);
    setSelectedProduct(null);
  };

  const openComparison = (product) => {
    setSelectedProduct(product);
  };

  const closeComparison = () => {
    setSelectedProduct(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      {/* HEADER */}
      <header className="sticky top-0 z-40 border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-5 py-4 lg:px-8">
          <button
            onClick={() => navigateToPage("Home")}
            className="flex items-center gap-2"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-700 text-xl text-white">
              B
            </div>

            <span className="text-xl font-extrabold tracking-tight">
              Bajeti <span className="text-green-700">Bora</span>
            </span>
          </button>

          <nav className="hidden items-center gap-8 md:flex">
            {["Home", "Compare", "History"].map((page) => (
              <button
                key={page}
                onClick={() => navigateToPage(page)}
                className={`text-sm font-semibold transition ${
                  activePage === page
                    ? "text-green-700"
                    : "text-gray-500 hover:text-green-700"
                }`}
              >
                {page}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-full bg-gray-100 px-3 py-2 text-sm font-medium text-gray-600 sm:flex">
              <span>📍</span>
              <span>{selectedLocation}</span>
            </div>

            <button className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 font-bold text-green-800">
              U
            </button>
          </div>
        </div>

        {/* MOBILE NAVIGATION */}
        <div className="flex justify-center gap-8 border-t border-gray-100 py-3 md:hidden">
          {["Home", "Compare", "History"].map((page) => (
            <button
              key={page}
              onClick={() => navigateToPage(page)}
              className={`text-sm font-semibold ${
                activePage === page ? "text-green-700" : "text-gray-500"
              }`}
            >
              {page}
            </button>
          ))}
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8 lg:px-8">
        {/* HOME PAGE */}
        {activePage === "Home" && (
          <>
            {/* HERO */}
            <section className="relative overflow-hidden rounded-3xl bg-green-800 px-6 py-12 text-white md:px-12 md:py-16">
              <div className="relative z-10 max-w-2xl">
                <span className="mb-4 inline-block rounded-full bg-white/15 px-4 py-2 text-xs font-semibold uppercase tracking-wider">
                  Smart shopping starts here
                </span>

                <h1 className="mb-5 text-4xl font-extrabold leading-tight md:text-5xl">
                  Make Every Shilling Count.
                </h1>

                <p className="mb-8 max-w-xl text-base leading-relaxed text-green-100 md:text-lg">
                  Compare supermarket prices, discover better deals and make
                  smarter shopping decisions without stretching your budget.
                </p>

                {/* SEARCH */}
                <div className="flex flex-col gap-3 rounded-2xl bg-white p-2 shadow-xl sm:flex-row">
                  <div className="flex flex-1 items-center gap-3 px-3">
                    <span className="text-xl">🔎</span>

                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search products, e.g. maize flour..."
                      className="w-full bg-transparent py-3 text-sm text-gray-900 outline-none placeholder:text-gray-400"
                    />
                  </div>

                  <button
                    onClick={() => setShowAll(true)}
                    className="rounded-xl bg-green-700 px-8 py-3 font-bold text-white transition hover:bg-green-900"
                  >
                    Search
                  </button>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <label className="text-sm text-green-100">
                    Your location:
                  </label>

                  <select
                    value={selectedLocation}
                    onChange={(e) => setSelectedLocation(e.target.value)}
                    className="rounded-lg border border-white/20 bg-green-900 px-3 py-2 text-sm text-white outline-none"
                  >
                    {locations.map((place) => (
                      <option key={place} value={place}>
                        {place}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pointer-events-none absolute -right-12 -top-12 hidden h-80 w-80 rounded-full border-[35px] border-white/10 lg:block" />
              <div className="pointer-events-none absolute -bottom-32 right-32 hidden h-80 w-80 rounded-full border-[35px] border-white/10 lg:block" />
            </section>

            {/* CATEGORIES */}
            <section className="mt-10">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold">Browse Categories</h2>
                <span className="text-sm text-gray-500">
                  Find what you need
                </span>
              </div>

              <div className="flex flex-wrap gap-3">
                {categories.map((item) => (
                  <button
                    key={item}
                    onClick={() => {
                      setCategory(item);
                      setShowAll(false);
                    }}
                    className={`rounded-full border px-5 py-2.5 text-sm font-semibold transition ${
                      category === item
                        ? "border-green-700 bg-green-700 text-white"
                        : "border-gray-200 bg-white text-gray-600 hover:border-green-600 hover:text-green-700"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </section>

            {/* SUMMARY CARDS */}
            <section className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-green-100 text-xl">
                  🛒
                </div>
                <p className="text-sm text-gray-500">Products tracked</p>
                <h3 className="mt-1 text-3xl font-extrabold">06</h3>
                <p className="mt-2 text-xs text-gray-400">
                  Demonstration product listings
                </p>
              </div>

              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-xl">
                  🏪
                </div>
                <p className="text-sm text-gray-500">Stores compared</p>
                <h3 className="mt-1 text-3xl font-extrabold">04</h3>
                <p className="mt-2 text-xs text-gray-400">
                  Naivas, Carrefour, Quickmart and Chandarana
                </p>
              </div>

              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-yellow-100 text-xl">
                  💰
                </div>
                <p className="text-sm text-gray-500">
                  Potential savings across listings
                </p>
                <h3 className="mt-1 text-3xl font-extrabold text-green-700">
                  {formatPrice(totalSavings)}
                </h3>
                <p className="mt-2 text-xs text-gray-400">
                  Based on illustrative previous prices
                </p>
              </div>
            </section>

            {/* FEATURED DEALS */}
            <section className="mt-12">
              <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="mb-1 text-sm font-semibold text-green-700">
                    SMART SHOPPING
                  </p>
                  <h2 className="text-2xl font-extrabold">Featured Deals</h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Compare prices and find where to save.
                  </p>
                </div>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-green-600"
                >
                  <option value="lowest">Lowest price first</option>
                  <option value="highest">Highest price first</option>
                  <option value="name">Product name</option>
                </select>
              </div>

              {displayedProducts.length === 0 ? (
                <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center">
                  <div className="mb-3 text-4xl">🔎</div>
                  <h3 className="font-bold">No products found</h3>
                  <p className="mt-2 text-sm text-gray-500">
                    Try another search or choose a different category.
                  </p>
                  <button
                    onClick={() => {
                      setSearch("");
                      setCategory("All");
                    }}
                    className="mt-4 font-semibold text-green-700"
                  >
                    Clear filters
                  </button>
                </div>
              ) : (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {displayedProducts.map((product) => {
                    const savings =
                      product.previousPrice - product.lowestPrice;

                    return (
                      <article
                        key={product.id}
                        className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                      >
                        <div className="relative flex h-44 items-center justify-center bg-gray-100">
                          <span className="text-7xl">{product.image}</span>

                          <span className="absolute left-4 top-4 rounded-full bg-green-700 px-3 py-1 text-xs font-bold text-white">
                            Best price
                          </span>

                          {savings > 0 && (
                            <span className="absolute right-4 top-4 rounded-full bg-yellow-100 px-3 py-1 text-xs font-bold text-yellow-800">
                              Save {formatPrice(savings)}
                            </span>
                          )}
                        </div>

                        <div className="p-5">
                          <div className="mb-3 flex items-start justify-between gap-3">
                            <div>
                              <h3 className="font-bold">{product.name}</h3>
                              <p className="mt-1 text-sm text-gray-500">
                                Size: {product.size}
                              </p>
                            </div>

                            <span className="rounded-lg bg-gray-100 px-2 py-1 text-xs text-gray-500">
                              {product.category}
                            </span>
                          </div>

                          <div className="rounded-xl bg-green-50 p-4">
                            <p className="text-xs font-medium text-gray-500">
                              Lowest available price
                            </p>
                            <div className="mt-1 flex items-end justify-between">
                              <span className="text-2xl font-extrabold text-green-800">
                                {formatPrice(product.lowestPrice)}
                              </span>
                              <span className="text-xs font-semibold text-green-700">
                                {product.store}
                              </span>
                            </div>
                          </div>

                          <button
                            onClick={() => openComparison(product)}
                            className="mt-4 w-full rounded-xl bg-green-700 px-4 py-3 text-sm font-bold text-white transition hover:bg-green-900"
                          >
                            Compare Prices
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}

              {filteredProducts.length > 3 && (
                <div className="mt-7 text-center">
                  <button
                    onClick={() => setShowAll(!showAll)}
                    className="rounded-xl border border-green-700 px-7 py-3 text-sm font-bold text-green-700 transition hover:bg-green-50"
                  >
                    {showAll ? "Show Less" : "View All Products"}
                  </button>
                </div>
              )}
            </section>

            {/* RECENT PRICE UPDATES */}
            <section className="mt-14">
              <div className="mb-6">
                <p className="mb-1 text-sm font-semibold text-green-700">
                  MARKET ACTIVITY
                </p>
                <h2 className="text-2xl font-extrabold">
                  Recent Price Updates
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  See the latest example prices in our listings.
                </p>
              </div>

              <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                {recentUpdates.map((product, index) => (
                  <div
                    key={product.id}
                    className={`flex flex-wrap items-center justify-between gap-4 p-5 ${
                      index !== recentUpdates.length - 1
                        ? "border-b border-gray-100"
                        : ""
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100 text-2xl">
                        {product.image}
                      </div>

                      <div>
                        <h3 className="font-bold">{product.name}</h3>
                        <p className="mt-1 text-sm text-gray-500">
                          {product.store} · {product.updated}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="font-bold text-green-700">
                        {formatPrice(product.lowestPrice)}
                      </span>

                      <button
                        onClick={() => openComparison(product)}
                        className="text-sm font-semibold text-green-700 hover:underline"
                      >
                        Compare
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {/* COMPARE PAGE */}
        {activePage === "Compare" && (
          <section>
            <div className="mb-8">
              <p className="mb-1 text-sm font-semibold text-green-700">
                PRICE COMPARISON
              </p>
              <h1 className="text-3xl font-extrabold">Compare Products</h1>
              <p className="mt-2 text-gray-500">
                Find the best listed price across supermarkets.
              </p>
            </div>

            <div className="mb-6 flex flex-col gap-4 sm:flex-row">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search for a product..."
                className="flex-1 rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-green-600"
              />

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none"
              >
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead className="bg-gray-100 text-gray-600">
                  <tr>
                    <th className="p-4">Product</th>
                    <th className="p-4">Lowest price</th>
                    <th className="p-4">Store</th>
                    <th className="p-4">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredProducts.map((product) => (
                    <tr key={product.id} className="border-t border-gray-100">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{product.image}</span>
                          <div>
                            <p className="font-bold">{product.name}</p>
                            <p className="text-xs text-gray-500">
                              {product.size}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 font-bold text-green-700">
                        {formatPrice(product.lowestPrice)}
                      </td>
                      <td className="p-4">{product.store}</td>
                      <td className="p-4">
                        <button
                          onClick={() => openComparison(product)}
                          className="font-semibold text-green-700 hover:underline"
                        >
                          View prices
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredProducts.length === 0 && (
                <p className="p-8 text-center text-gray-500">
                  No matching products found.
                </p>
              )}
            </div>
          </section>
        )}

        {/* HISTORY PAGE */}
        {activePage === "History" && (
          <section>
            <div className="mb-8">
              <p className="mb-1 text-sm font-semibold text-green-700">
                PRICE HISTORY
              </p>
              <h1 className="text-3xl font-extrabold">Price History</h1>
              <p className="mt-2 text-gray-500">
                Review the example prices and previous listed prices.
              </p>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead className="bg-gray-100 text-gray-600">
                  <tr>
                    <th className="p-4">Product</th>
                    <th className="p-4">Previous price</th>
                    <th className="p-4">Current price</th>
                    <th className="p-4">Difference</th>
                    <th className="p-4">Last update</th>
                  </tr>
                </thead>

                <tbody>
                  {products.map((product) => {
                    const difference =
                      product.previousPrice - product.lowestPrice;

                    return (
                      <tr
                        key={product.id}
                        className="border-t border-gray-100"
                      >
                        <td className="p-4 font-bold">{product.name}</td>
                        <td className="p-4 text-gray-500">
                          {formatPrice(product.previousPrice)}
                        </td>
                        <td className="p-4 font-bold text-green-700">
                          {formatPrice(product.lowestPrice)}
                        </td>
                        <td className="p-4 font-semibold text-green-700">
                          -{formatPrice(difference)}
                        </td>
                        <td className="p-4 text-gray-500">
                          {product.updated}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>

      {/* PRICE COMPARISON MODAL */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={closeComparison}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex items-start justify-between">
              <div>
                <p className="text-sm font-semibold text-green-700">
                  PRICE COMPARISON
                </p>
                <h2 className="mt-1 text-2xl font-extrabold">
                  {selectedProduct.name}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Size: {selectedProduct.size}
                </p>
              </div>

              <button
                onClick={closeComparison}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-xl text-gray-600 hover:bg-gray-200"
                aria-label="Close comparison"
              >
                ×
              </button>
            </div>

            <div className="mb-5 rounded-xl bg-green-50 p-4">
              <p className="text-sm text-gray-600">Best available price</p>
              <p className="mt-1 text-3xl font-extrabold text-green-800">
                {formatPrice(selectedProduct.lowestPrice)}
              </p>
              <p className="mt-1 text-sm text-green-700">
                At {selectedProduct.store}
              </p>
            </div>

            <h3 className="mb-3 font-bold">Prices by supermarket</h3>

            <div className="space-y-3">
              {[...selectedProduct.prices]
                .sort((a, b) => a.price - b.price)
                .map((item, index) => (
                  <div
                    key={item.store}
                    className={`flex items-center justify-between rounded-xl border p-4 ${
                      index === 0
                        ? "border-green-300 bg-green-50"
                        : "border-gray-100"
                    }`}
                  >
                    <div>
                      <p className="font-semibold">{item.store}</p>
                      {index === 0 && (
                        <span className="mt-1 inline-block text-xs font-bold text-green-700">
                          LOWEST PRICE
                        </span>
                      )}
                    </div>

                    <p className="font-extrabold">
                      {formatPrice(item.price)}
                    </p>
                  </div>
                ))}
            </div>

            <p className="mt-5 text-xs leading-relaxed text-gray-400">
              Demonstration prices for the Bajeti Bora prototype. Confirm
              prices with the supermarket before purchasing.
            </p>

            <button
              onClick={closeComparison}
              className="mt-5 w-full rounded-xl bg-green-700 py-3 font-bold text-white hover:bg-green-900"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* CENTRED FOOTER */}
      <footer className="mt-16 bg-gray-900 text-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 justify-items-center gap-10 px-5 py-14 text-center md:grid-cols-3 lg:px-8">
          <div className="flex flex-col items-center text-center">
            <h2 className="text-2xl font-extrabold">
              Bajeti <span className="text-green-400">Bora</span>
            </h2>

            <p className="mt-3 max-w-xs text-sm leading-relaxed text-gray-400">
              Make every shilling of your salary work harder. Compare prices,
              discover savings and shop smarter.
            </p>
          </div>

          <div className="flex flex-col items-center text-center">
            <h3 className="mb-4 font-bold">Quick Links</h3>

            <div className="flex flex-col items-center gap-3 text-sm text-gray-400">
              {["Home", "Compare", "History"].map((page) => (
                <button
                  key={page}
                  onClick={() => {
                    navigateToPage(page);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="transition hover:text-green-400"
                >
                  {page}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col items-center text-center">
            <h3 className="mb-4 font-bold">About Bajeti Bora</h3>

            <p className="max-w-xs text-sm leading-relaxed text-gray-400">
              Helping Kenyan shoppers make informed purchasing decisions
              through price transparency.
            </p>
          </div>
        </div>

        <div className="border-t border-gray-800 px-5 py-5 text-center text-xs text-gray-500">
          © {new Date().getFullYear()} Bajeti Bora. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

export default Dashboard;
