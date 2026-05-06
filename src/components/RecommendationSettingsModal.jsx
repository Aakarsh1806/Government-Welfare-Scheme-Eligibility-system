import { useEffect, useState } from "react";
import { SlidersHorizontal, Layers3, Sparkles, XCircle } from "lucide-react";

export default function RecommendationSettingsModal({
  isOpen,
  onClose,
  initialSettings,
  defaultSettings,
  sectorOptions = [],
  onApply,
}) {
  const [draftSettings, setDraftSettings] = useState(initialSettings);

  useEffect(() => {
    if (isOpen) {
      setDraftSettings(initialSettings);
    }
  }, [isOpen, initialSettings]);

  if (!isOpen) return null;

  const updatePriority = (priority) => {
    setDraftSettings((prev) => ({ ...prev, priority }));
  };

  const toggleSector = (sector) => {
    setDraftSettings((prev) => ({
      ...prev,
      sectorFocus: {
        ...prev.sectorFocus,
        [sector]: !(prev.sectorFocus[sector] ?? true),
      },
    }));
  };

  const toggleSensitivity = () => {
    setDraftSettings((prev) => ({
      ...prev,
      showNearlyEligible: !prev.showNearlyEligible,
    }));
  };

  const resetToDefault = () => {
    setDraftSettings(defaultSettings);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl border border-gray-200 w-full max-w-2xl max-h-[90vh] overflow-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">Personalize Your Recommendations</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <XCircle className="w-6 h-6" />
          </button>
        </div>

        <div className="px-6 py-6 space-y-7">
          <section>
            <div className="flex items-center gap-2 mb-3">
              <SlidersHorizontal className="w-5 h-5 text-[#002d72]" />
              <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide">What should we prioritize?</h3>
            </div>
            <div className="space-y-2.5">
              {[
                { value: "benefit", label: "Highest Benefit Amount" },
                { value: "deadline", label: "Nearest Deadlines" },
                { value: "easy", label: "Easiest to Apply" },
              ].map((option) => (
                <label key={option.value} className="flex items-center gap-3 rounded-lg border border-gray-200 px-4 py-3 cursor-pointer hover:bg-gray-50">
                  <input
                    type="radio"
                    name="priority"
                    value={option.value}
                    checked={draftSettings.priority === option.value}
                    onChange={() => updatePriority(option.value)}
                    className="h-4 w-4 text-[#002d72] focus:ring-[#002d72]"
                  />
                  <span className="text-sm font-medium text-gray-800">{option.label}</span>
                </label>
              ))}
            </div>
          </section>

          <section>
            <div className="flex items-center gap-2 mb-3">
              <Layers3 className="w-5 h-5 text-[#002d72]" />
              <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide">Sector Focus</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {sectorOptions.map((sector) => (
                <label key={sector} className="flex items-center gap-3 rounded-lg border border-gray-200 px-4 py-3 cursor-pointer hover:bg-gray-50">
                  <input
                    type="checkbox"
                    checked={draftSettings.sectorFocus[sector] ?? true}
                    onChange={() => toggleSector(sector)}
                    className="h-4 w-4 rounded text-[#002d72] focus:ring-[#002d72]"
                  />
                  <span className="text-sm font-medium text-gray-800">{sector}</span>
                </label>
              ))}
            </div>
          </section>

          <section>
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-5 h-5 text-[#002d72]" />
              <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide">Sensitivity</h3>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-gray-200 px-4 py-3">
              <p className="text-sm font-medium text-gray-800">Show schemes I am nearly eligible for</p>
              <button
                onClick={toggleSensitivity}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  draftSettings.showNearlyEligible ? "bg-[#002d72]" : "bg-gray-300"
                }`}
                aria-label="Toggle nearly eligible schemes"
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                    draftSettings.showNearlyEligible ? "translate-x-5" : "translate-x-1"
                  }`}
                />
              </button>
            </div>
          </section>
        </div>

        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200">
          <button
            onClick={resetToDefault}
            className="text-sm font-semibold text-[#002d72] hover:underline"
          >
            Reset to Default
          </button>
          <button
            onClick={() => onApply(draftSettings)}
            className="px-5 py-2.5 text-sm font-semibold text-white rounded-md hover:opacity-90"
            style={{ backgroundColor: "#002d72" }}
          >
            Apply Changes
          </button>
        </div>
      </div>
    </div>
  );
}
