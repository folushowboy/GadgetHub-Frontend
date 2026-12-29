import { useState } from "react";

import { groupSpecifications } from "../../../utils/productUtils";

function ProductSpecifications({
  description,
  specifications = [],
}) {
  const [activeTab, setActiveTab] =
    useState("description");

  const groups = groupSpecifications(
    specifications
  );

  const tabs = [
    {
      value: "description",
      label: "Description",
    },
    {
      value: "specifications",
      label: "Specifications",
    },
  ];

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">

      {/* Navigation */}
      <div className="flex border-b border-slate-200">

        {tabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            aria-pressed={activeTab === tab.value}
            onClick={() =>
              setActiveTab(tab.value)
            }
            className={`cursor-pointer border-b-2 px-5 py-4 text-sm font-semibold transition-colors sm:px-8 ${
              activeTab === tab.value
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-blue-600"
            }`}
          >
            {tab.label}
          </button>
        ))}

      </div>

      {/* Content */}
      <div className="p-5 sm:p-8">

        {activeTab === "description" ? (
          <div>

            <h2 className="mb-4 text-xl font-bold text-slate-900">
              Product Description
            </h2>

            <p className="whitespace-pre-line text-sm leading-7 text-slate-600 sm:text-base">
              {description ||
                "No description is available."}
            </p>

          </div>
        ) : (
          <div className="space-y-8">

            <h2 className="text-xl font-bold text-slate-900">
              Technical Specifications
            </h2>

            {groups.length === 0 ? (
              <p className="text-sm text-slate-500">
                No specifications are available.
              </p>
            ) : (
              groups.map((group) => (
                <div key={group.name}>

                  <h3 className="mb-3 text-base font-semibold text-slate-900">
                    {group.name}
                  </h3>

                  <dl className="overflow-hidden rounded-lg border border-slate-200">

                    {group.items.map(
                      (specification, index) => (
                        <div
                          key={specification.id}
                          className={`grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 border-b border-slate-200 px-4 py-3 last:border-b-0 sm:px-6 ${
                            index % 2 === 0
                              ? "bg-slate-50"
                              : "bg-white"
                          }`}
                        >

                          <dt className="break-words text-sm font-medium text-slate-700">
                            {specification.name}
                          </dt>

                          <dd className="break-words text-sm text-slate-600">
                            {specification.value}
                          </dd>

                        </div>
                      )
                    )}

                  </dl>

                </div>
              ))
            )}

          </div>
        )}

      </div>

    </section>
  );
}

export default ProductSpecifications;