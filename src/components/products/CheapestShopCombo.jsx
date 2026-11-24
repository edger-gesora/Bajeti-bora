function CheapestShopCombo({ comboData }) {
  const { bestSingleStore, splitShopPlan, splitTotal, savings } = comboData;

  if (!splitShopPlan || splitShopPlan.length === 0) {
    return null;
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <h3 className="text-base font-semibold text-gray-900">
        Supermarket Price Comparison & Cheapest Combo
      </h3>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {/* Best Single Supermarket Option */}
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
          <p className="text-xs font-medium uppercase text-gray-500">
            One-Stop Supermarket Option
          </p>
          {bestSingleStore ? (
            <>
              <p className="mt-1 text-lg font-bold text-gray-900">
                {bestSingleStore.store}
              </p>
              <p className="text-sm text-gray-700">
                Estimated Total:{" "}
                <span className="font-semibold">
                  KSh {bestSingleStore.total.toLocaleString()}
                </span>
              </p>
            </>
          ) : (
            <p className="mt-1 text-sm text-gray-500">Not enough store data yet</p>
          )}
        </div>

        {/* Cheapest Multi-Shop Combination */}
        <div className="rounded-lg border border-blue-200 bg-blue-50 p-3">
          <p className="text-xs font-medium uppercase text-blue-700">
            Cheapest Shop Combination
          </p>
          <p className="mt-1 text-lg font-bold text-blue-900">
            KSh {splitTotal.toLocaleString()}
          </p>
          {savings > 0 ? (
            <p className="text-xs font-medium text-green-700">
              Saves you KSh {savings.toLocaleString()} compared to buying at one store!
            </p>
          ) : (
            <p className="text-xs text-blue-700">
              Lowest available prices across reported shops
            </p>
          )}
        </div>
      </div>

      {/* Item-by-item breakdown showing where to buy each item */}
      <div className="mt-4">
        <p className="mb-2 text-xs font-semibold uppercase text-gray-500">
          Where to buy each item cheapest:
        </p>
        <ul className="divide-y divide-gray-100 text-sm">
          {splitShopPlan.map((entry, idx) => (
            <li key={idx} className="flex items-center justify-between py-2">
              <div>
                <span className="font-medium text-gray-800">{entry.name}</span>
                <span className="ml-1 text-xs text-gray-500">x{entry.quantity}</span>
              </div>
              <div className="text-right">
                <span className="rounded bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700">
                  {entry.bestStore}
                </span>
                <span className="ml-2 font-semibold text-gray-900">
                  KSh {entry.subtotal.toLocaleString()}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default CheapestShopCombo;