import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Layers3, XCircle } from "lucide-react";
import api from "../utils/api";

const comparisonRows = [
  { key: "category", label: "Category" },
  { key: "benefit_amount", label: "Benefit Amount" },
  { key: "min_age", label: "Minimum Age" },
  { key: "max_income_limit", label: "Income Limit" },
  { key: "target_state", label: "Target State" },
];

export default function CompareSection() {
  const navigate = useNavigate();
  const [schemes, setSchemes] = useState([]);
  const [selectedSchemeIds, setSelectedSchemeIds] = useState([]);
  const [showComparisonModal, setShowComparisonModal] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState(false);

  useEffect(() => {
    api.get("/schemes/all")
      .then((response) => {
        setSchemes(response.data?.schemes || []);
      })
      .catch(() => {
        setFetchError(true);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const selectedSchemes = useMemo(
    () => schemes.filter((scheme) => selectedSchemeIds.includes(scheme.id)),
    [schemes, selectedSchemeIds]
  );

  const toggleSchemeSelection = (schemeId) => {
    setSelectedSchemeIds((prev) => {
      if (prev.includes(schemeId)) {
        return prev.filter((id) => id !== schemeId);
      }
      return [...prev, schemeId];
    });
  };

  const clearSelection = () => {
    setSelectedSchemeIds([]);
    setShowComparisonModal(false);
  };

  const openComparison = () => {
    if (selectedSchemeIds.length >= 2) {
      setShowComparisonModal(true);
    }
  };

  const getBenefitLabel = (value) => {
    const amount = Number(value || 0);
    if (!amount) {
      return "Free / Non-monetary";
    }
    return `₹${amount.toLocaleString("en-IN")}`;
  };

  const getRowValue = (scheme, key) => {
    if (key === "benefit_amount") {
      return getBenefitLabel(scheme.benefit_amount);
    }

    return scheme[key] || "N/A";
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Compare Schemes</h1>
            <p className="text-sm text-gray-600 mt-1">Select at least two schemes to view a side-by-side comparison.</p>
          </div>
          <button
            onClick={() => navigate("/dashboard")}
            className="text-sm font-medium text-[#002d72] hover:underline"
          >
            Back to Dashboard
          </button>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <div>
              <h2 className="font-bold text-gray-900 text-base">Available Schemes</h2>
              <p className="text-sm text-gray-500">Select cards to add them to your compare queue.</p>
            </div>
            <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-3 py-1.5 rounded-full">
              {selectedSchemeIds.length} selected
            </span>
          </div>

          <div className="p-6">
            {isLoading ? (
              <div className="text-center py-12">
                <p className="text-gray-600 font-medium">Loading schemes...</p>
              </div>
            ) : fetchError ? (
              <div className="text-center py-12">
                <p className="text-gray-600 font-medium">Failed to load. Try again.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {schemes.map((scheme) => {
                const isSelected = selectedSchemeIds.includes(scheme.id);

                return (
                  <div
                    key={scheme.id}
                    className={`rounded-xl border p-5 flex flex-col transition-all bg-white relative ${
                      isSelected
                        ? "border-[#002d72] ring-2 ring-blue-100 shadow"
                        : "border-gray-200 hover:shadow-md"
                    }`}
                  >
                    <button
                      onClick={() => toggleSchemeSelection(scheme.id)}
                      className={`absolute top-3 right-3 text-xs font-semibold px-3 py-1 rounded-full border transition-colors ${
                        isSelected
                          ? "bg-[#002d72] text-white border-[#002d72]"
                          : "bg-white text-[#002d72] border-[#002d72] hover:bg-blue-50"
                      }`}
                    >
                      {isSelected ? "Selected" : "Select to Compare"}
                    </button>

                    <div className="flex items-center gap-3 mb-3 pr-24">
                      <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 bg-blue-50">
                        <Layers3 className="w-5 h-5 text-[#002d72]" />
                      </div>
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700">
                        {scheme.category || "Uncategorized"}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 font-medium mb-1">{scheme.category || "Uncategorized"}</p>
                    <h3 className="font-bold text-gray-900 text-sm mb-2 leading-snug">{scheme.title}</h3>
                    <p className="text-xs text-gray-500 leading-relaxed flex-1 mb-4">{scheme.description}</p>
                    <div className="rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-600">
                      <p><strong className="text-gray-700">Benefit:</strong> {getBenefitLabel(scheme.benefit_amount)}</p>
                      <p><strong className="text-gray-700">Age:</strong> {scheme.min_age || "N/A"}</p>
                    </div>
                  </div>
                );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 border-t border-gray-200 bg-white/95 backdrop-blur z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
          <p className="text-sm font-semibold text-gray-800">
            {selectedSchemeIds.length} {selectedSchemeIds.length === 1 ? "Scheme" : "Schemes"} Selected
          </p>
          <div className="flex items-center gap-3">
            <button
              onClick={clearSelection}
              disabled={selectedSchemeIds.length === 0}
              className="px-4 py-2 text-sm font-semibold rounded-md border border-gray-300 text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Clear Selection
            </button>
            <button
              onClick={openComparison}
              disabled={selectedSchemeIds.length < 2}
              className="px-4 py-2 text-sm font-semibold rounded-md text-white disabled:bg-gray-400 disabled:cursor-not-allowed"
              style={{ backgroundColor: selectedSchemeIds.length >= 2 ? "#002d72" : undefined }}
            >
              Compare Now
            </button>
          </div>
        </div>
      </div>

      {showComparisonModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-6xl max-h-[90vh] overflow-hidden border border-gray-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">Scheme Comparison</h2>
              <button
                onClick={() => setShowComparisonModal(false)}
                className="inline-flex items-center gap-1 text-sm font-semibold text-gray-600 hover:text-gray-900"
              >
                <XCircle className="w-5 h-5" />
                Close
              </button>
            </div>

            <div className="overflow-auto p-6">
              <div className="min-w-[760px]">
                <table className="w-full border border-gray-200 rounded-lg overflow-hidden">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="text-left text-sm font-bold text-gray-800 px-4 py-3 border-b border-gray-200 w-52">Criteria</th>
                      {selectedSchemes.map((scheme) => (
                        <th key={scheme.id} className="text-left text-sm font-bold text-[#002d72] px-4 py-3 border-b border-gray-200 min-w-56">
                          {scheme.title}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {comparisonRows.map((row, rowIndex) => (
                      <tr key={row.key} className={rowIndex % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                        <td className="px-4 py-3 text-sm font-semibold text-gray-800 border-b border-gray-200">
                          {row.label}
                        </td>
                        {selectedSchemes.map((scheme) => (
                          <td key={`${row.key}-${scheme.id}`} className="px-4 py-3 text-sm text-gray-700 border-b border-gray-200 align-top">
                            {getRowValue(scheme, row.key)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
