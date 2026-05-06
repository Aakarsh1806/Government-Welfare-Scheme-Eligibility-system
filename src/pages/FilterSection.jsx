import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import SchemeCard from "../components/SchemeCard";
import api from "../utils/api";

export default function FilterSection() {
  const navigate = useNavigate();
  const [schemes, setSchemes] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState(false);

  const fetchSchemes = async () => {
    try {
      setIsLoading(true);
      setFetchError(false);
      const response = await api.get("/schemes/all");
      const data = response.data?.schemes || (Array.isArray(response.data) ? response.data : []);
      setSchemes(data);
    } catch (error) {
      console.error("Failed to fetch schemes", error);
      setSchemes([]);
      setFetchError(true);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSchemes();
  }, []);

  const categories = useMemo(
    () => [...new Set(schemes.map((scheme) => scheme.category).filter(Boolean))].sort(),
    [schemes]
  );

  const filteredSchemes = useMemo(() => {
    if (selectedCategories.length === 0) {
      return schemes;
    }

    const normalizedSelected = selectedCategories.map((c) =>
      c.trim().toLowerCase()
    );

    return schemes.filter((scheme) => {
      const schemeCategory = String(scheme.category || "").trim().toLowerCase();
      return normalizedSelected.includes(schemeCategory);
    });
  }, [schemes, selectedCategories]);

  const handleCategoryClick = (category) => {
    if (category === "") {
      setSelectedCategories([]);
      return;
    }
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    );
  };

  const clearAllFilters = () => setSelectedCategories([]);

  const applyScheme = (id) => {
    navigate(`/apply/${id}`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-center justify-between gap-4 mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Explore All Schemes</h1>
          <button
            onClick={() => navigate("/dashboard")}
            className="text-sm font-medium text-[#002d72] hover:underline"
          >
            Back to Dashboard
          </button>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5 shadow-sm mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <p className="text-sm font-semibold text-gray-700">Category Filters</p>
            <button
              onClick={clearAllFilters}
              disabled={selectedCategories.length === 0}
              className="text-sm font-medium text-[#002d72] disabled:text-gray-400 disabled:cursor-not-allowed hover:underline"
            >
              Clear All Filters
            </button>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {["All", ...categories].map((category) => {
              const isSelected =
                category === "All"
                  ? selectedCategories.length === 0
                  : selectedCategories.includes(category);
              return (
                <button
                  key={category}
                  onClick={() => handleCategoryClick(category === "All" ? "" : category)}
                  className={`px-4 py-2 rounded-full text-sm font-semibold border transition-colors ${
                    isSelected
                      ? "bg-[#002d72] text-white border-[#002d72]"
                      : "bg-transparent text-[#002d72] border-[#002d72] hover:bg-blue-50"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <div>
              <h2 className="font-bold text-gray-900 text-base">Eligible Schemes</h2>
              <p className="text-sm text-gray-500">
                {selectedCategories.length === 0
                  ? "Showing all categories"
                  : `Filtered by: ${selectedCategories.join(", ")}`}
              </p>
            </div>
            <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-3 py-1.5 rounded-full">
              {filteredSchemes.length} shown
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
                <button
                  onClick={() => {
                    setFetchError(false);
                    fetchSchemes();
                  }}
                  className="mt-3 text-sm font-medium text-[#002d72] hover:underline"
                >
                  Retry
                </button>
              </div>
            ) : filteredSchemes.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredSchemes.map((scheme) => (
                  <SchemeCard key={scheme.id} scheme={scheme} onApply={applyScheme} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-600 font-medium">No schemes match your selected filters.</p>
                <button
                  onClick={clearAllFilters}
                  className="mt-3 text-sm font-medium text-[#002d72] hover:underline"
                >
                  Reset filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
