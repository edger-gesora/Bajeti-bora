function ProductCard({ product, currentUser, onAddToShoppingList, onDelete }) {
  // Check if current logged-in user is the original reporter
  const isOwner = currentUser && product.reported_by === currentUser.name;

  // Calculate price drop savings if previous_price is higher than current price
  const hasSavings =
    product.previous_price && product.previous_price > product.price;
  const savingsAmount = hasSavings ? product.previous_price - product.price : 0;

  return (
    <div className="flex flex-col justify-between rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="inline-block rounded bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700">
              {product.category}
            </span>
            {product.is_essential && (
              <span className="ml-1.5 inline-block rounded bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700">
                Essential
              </span>
            )}
          </div>
          <span className="text-xs text-gray-500">{product.town}</span>
        </div>

        <h3 className="mt-2 text-base font-semibold text-gray-900">
          {product.name}{" "}
          {product.unit && (
            <span className="text-sm font-normal text-gray-500">({product.unit})</span>
          )}
        </h3>

        <p className="mt-1 text-sm font-medium text-gray-700">
          Store: <span className="text-gray-900">{product.store}</span>
        </p>

        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-xl font-bold text-gray-900">
            KSh {product.price.toLocaleString()}
          </span>
          {hasSavings && (
            <span className="text-xs text-gray-400 line-through">
              KSh {product.previous_price.toLocaleString()}
            </span>
          )}
        </div>

        {hasSavings && (
          <p className="mt-1 text-xs font-medium text-green-700">
            Save KSh {savingsAmount.toLocaleString()} vs previous price
          </p>
        )}
      </div>

      <div className="mt-4 border-t border-gray-100 pt-3">
        <p className="mb-2 text-xs text-gray-400">
          Reported by {product.reported_by || "Community"}
        </p>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onAddToShoppingList(product)}
            className="flex-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
          >
            + Add to List
          </button>

          {isOwner && (
            <button
              type="button"
              onClick={() => onDelete(product.id)}
              className="rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
            >
              Delete
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default ProductCard;