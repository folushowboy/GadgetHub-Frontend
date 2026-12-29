import {
  useCategories,
  useBrands,
  useProducts,
} from "../../../hooks/useCatalogue";

function CatalogueTest() {
  const categoriesQuery = useCategories();

  const brandsQuery = useBrands();

  const productsQuery = useProducts({
    PageNumber: 1,
    PageSize: 8,
  });

  const queries = [
    {
      name: "Categories",
      query: categoriesQuery,
    },
    {
      name: "Brands",
      query: brandsQuery,
    },
    {
      name: "Products",
      query: productsQuery,
    },
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">

      <h2 className="mb-6 text-2xl font-bold text-slate-900">
        Catalogue API Test
      </h2>

      <div className="grid gap-6 lg:grid-cols-3">

        {queries.map(({ name, query }) => (
          <div
            key={name}
            className="min-w-0 rounded-xl border border-slate-200 bg-white p-5"
          >

            <h3 className="text-lg font-semibold text-slate-900">
              {name}
            </h3>

            {query.isPending && (
              <p className="mt-4 text-slate-500">
                Loading...
              </p>
            )}

            {query.isError && (
              <div className="mt-4">

                <p className="text-sm text-red-600">
                  {query.error.message}
                </p>

                <button
                  type="button"
                  onClick={() => query.refetch()}
                  className="mt-3 cursor-pointer rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
                >
                  Try Again
                </button>

              </div>
            )}

            {query.isSuccess && (
              <div className="mt-4">

                <p className="mb-3 text-sm font-medium text-green-600">
                  API request successful
                </p>

                <pre className="max-h-96 overflow-auto rounded-lg bg-slate-100 p-4 text-xs text-slate-700">
                  {JSON.stringify(query.data, null, 2)}
                </pre>

              </div>
            )}

          </div>
        ))}

      </div>

    </section>
  );
}

export default CatalogueTest;