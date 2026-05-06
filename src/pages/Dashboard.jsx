import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  User, FileText,
  Pencil, Shield, Info, BadgeCheck,
  Search, Filter, GitCompare, HelpCircle
} from "lucide-react";
import SchemeCard from "../components/SchemeCard";
import RecommendationSettingsModal from "../components/RecommendationSettingsModal";
import UpdateProfileModal from "../components/UpdateProfileModal";
import ManageDocumentsModal from "../components/ManageDocumentsModal";
import { useUserProfile } from "../context/UserProfileContext";
import api from "../utils/api";

const defaultRecommendationSettings = {
  priority: "benefit",
  sectorFocus: {},
  showNearlyEligible: true,
};

const docLabelMap = {
  aadhaarCard: "Aadhaar Card",
  panCard: "PAN Card",
  rationCard: "Ration Card",
  incomeCertificate: "Income Certificate",
  casteCertificate: "Caste Certificate",
};

export default function Dashboard() {
  const navigate = useNavigate();
  const { profile, setProfile } = useUserProfile();
  const [showRecommendationModal, setShowRecommendationModal] = useState(false);
  const [showUpdateProfileModal, setShowUpdateProfileModal] = useState(false);
  const [showDocumentsModal, setShowDocumentsModal] = useState(false);
  const [recommendationSettings, setRecommendationSettings] = useState(defaultRecommendationSettings);
  const [schemes, setSchemes] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isPersonalized, setIsPersonalized] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [allCategories, setAllCategories] = useState([]);

  const sectorOptions = useMemo(() => allCategories, [allCategories]);

  const loadSchemes = async (settings = recommendationSettings) => {
    const token = window.localStorage.getItem("token");
    const selectedSectors = Object.keys(settings.sectorFocus)
      .filter(key => settings.sectorFocus[key] === true);

    try {
      setIsLoading(true);
      setErrorMessage("");

      if (token) {
        try {
          const params = {
            priority: settings.priority,
            nearlyEligible: settings.showNearlyEligible
          };

          if (selectedSectors.length > 0) {
            params.sectors = selectedSectors.join(',');
          }

          const response = await api.get("/schemes/recommendations", {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            params,
          });
          const data = response.data?.schemes || (Array.isArray(response.data) ? response.data : []);
          setSchemes(data);
          setAllCategories((prev) => {
            if (prev.length > 0) return prev;
            return [...new Set(data.map((s) => s.category).filter(Boolean))].sort();
          });
          setRecommendationSettings((prev) => {
            if (Object.keys(prev.sectorFocus).length === 0 && data.length > 0) {
              const categories = [
                ...new Set(data.map((s) => s.category).filter(Boolean)),
              ];
              const initialSectorFocus = {};
              categories.forEach((cat) => {
                initialSectorFocus[cat] = true;
              });
              return { ...prev, sectorFocus: initialSectorFocus };
            }
            return prev;
          });
          setIsPersonalized(true);
          return;
        } catch (error) {
          console.error("Recommendation fetch error:", error);
          setSchemes([]);
        }
      }

      const allSchemesResponse = await api.get("/schemes/all");
      const data = allSchemesResponse.data?.schemes || (Array.isArray(allSchemesResponse.data) ? allSchemesResponse.data : []);
      setSchemes(data);
      setAllCategories((prev) => {
        if (prev.length > 0) return prev;
        return [...new Set(data.map((s) => s.category).filter(Boolean))].sort();
      });
      setRecommendationSettings((prev) => {
        if (Object.keys(prev.sectorFocus).length === 0 && data.length > 0) {
          const categories = [
            ...new Set(data.map((s) => s.category).filter(Boolean)),
          ];
          const initialSectorFocus = {};
          categories.forEach((cat) => {
            initialSectorFocus[cat] = true;
          });
          return { ...prev, sectorFocus: initialSectorFocus };
        }
        return prev;
      });
      setIsPersonalized(false);
    } catch (error) {
      console.error("Failed to fetch dashboard data", error);
      setSchemes([]);
      setIsPersonalized(false);
      setErrorMessage("Failed to load. Try again.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSchemes(recommendationSettings);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredSchemes = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    let filtered = schemes.filter((scheme) => {
      if (!normalizedSearch) {
        return true;
      }

      return [scheme.title, scheme.description]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(normalizedSearch));
    });

    filtered = [...filtered].sort((a, b) => {
      if (recommendationSettings.priority === "benefit") {
        return Number(b.benefit_amount || 0) - Number(a.benefit_amount || 0);
      }

      if (recommendationSettings.priority === "deadline") {
        return String(a.title || "").localeCompare(String(b.title || ""));
      }

      return String(a.title || "").localeCompare(String(b.title || ""));
    });

    return filtered;
  }, [recommendationSettings.priority, schemes, searchTerm]);

  const availableDocs = Object.entries(profile.documentStatus || {})
    .filter(([, isAvailable]) => isAvailable)
    .map(([key]) => docLabelMap[key])
    .filter(Boolean);

  const monthlyIncome = Number(profile.monthlyIncome || 0);
  const monthlyIncomeLabel = monthlyIncome > 0
    ? `₹${monthlyIncome.toLocaleString("en-IN")} / month`
    : "Not provided";
  const displayName = profile.username || profile.name || "Citizen";
  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "C";

  const handleApplyRecommendationSettings = (nextSettings) => {
    const preferredSectors = Object.entries(nextSettings.sectorFocus || {})
      .filter(([, isEnabled]) => isEnabled)
      .map(([sector]) => sector);

    setRecommendationSettings(nextSettings);
    setProfile((prev) => ({
      ...prev,
      preferredSectors,
    }));
    setShowRecommendationModal(false);
    loadSchemes(nextSettings);
  };

  const applyScheme = (id) => {
    navigate(`/apply/${id}`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navy Blue Action Bar */}
      <div className="bg-[#002d72] px-4 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-4">
          {/* Search Bar */}
          <div className="flex-1 max-w-xs relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search schemes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-3 py-2 bg-white rounded-md text-sm font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>

          {/* Filter Button */}
          <button
            onClick={() => navigate("/dashboard/filter")}
            className="flex items-center gap-2 px-4 py-2 bg-white text-[#002d72] font-medium rounded-md hover:bg-blue-100 transition-colors"
          >
            <Filter className="w-4 h-4" />
            Filter
          </button>

          {/* Compare Schemes Button */}
          <button
            onClick={() => navigate("/dashboard/compare")}
            className="flex items-center gap-2 px-4 py-2 bg-white text-[#002d72] font-medium rounded-md hover:bg-blue-100 transition-colors"
          >
            <GitCompare className="w-4 h-4" />
            Compare
          </button>

          {/* Manage Recommendations Button */}
          <button
            onClick={() => setShowRecommendationModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-white text-[#002d72] font-medium rounded-md hover:bg-blue-100 transition-colors"
          >
            <HelpCircle className="w-4 h-4" />
            Manage Recommendations
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {/* Eligibility Banner */}
          <div className="mb-6 rounded-xl p-4 flex items-start gap-3 border border-blue-200" style={{ backgroundColor: "#eff6ff" }}>
          <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-blue-900">{schemes.length} schemes found for your profile</p>
            <p className="text-sm text-blue-700">{isPersonalized ? "Personalized for you" : "Showing all schemes"}</p>
          </div>
        </div>

        {/* Top Row: Profile + Documents */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Personal Profile Card */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <User className="w-5 h-5 text-gray-500" />
                <h2 className="font-bold text-gray-900 text-base">Personal Information</h2>
              </div>
              <button onClick={() => setShowUpdateProfileModal(true)} className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-md border transition-colors hover:bg-gray-50" style={{ borderColor: "#002d72", color: "#002d72" }}>
                <Pencil className="w-3.5 h-3.5" /> Update Profile
              </button>
            </div>
            <div className="px-6 py-5">
              <div className="flex items-center gap-4 mb-5">
                <div className="w-16 h-16 rounded-full bg-yellow-400 flex items-center justify-center font-bold text-yellow-900 text-2xl flex-shrink-0">
                  {initials}
                </div>
                <div>
                  <p className="font-bold text-gray-900 text-xl">{displayName}</p>
                  <p className="text-sm text-gray-500">{profile.email || "Not provided"}</p>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-green-100 text-green-800 mt-1">
                    <BadgeCheck className="w-3.5 h-3.5" /> Verified Citizen
                  </span>
                </div>
              </div>
              <div className="space-y-3">
                {[
                  ["Age", profile.age ? `${profile.age} years` : "Not provided"],
                  ["Gender", profile.gender || "Not provided"],
                  ["Monthly Income", monthlyIncomeLabel],
                  ["State", profile.state || "Not provided"],
                  ["District", profile.district || "Not provided"],
                  ["Category", profile.category || "Not provided"],
                  ["Mobile", profile.mobile || "Not provided"],
                  ["Aadhaar", profile.aadhaar || "Not provided"],
                ].map(([label, value]) => (
                      <div key={label} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                        <span className="text-sm text-gray-500">{label}</span>
                        <span className="text-sm font-semibold text-gray-800">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Digital Vault Card */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                  <div className="flex items-center gap-2">
                    <Shield className="w-5 h-5 text-gray-500" />
                    <h2 className="font-bold text-gray-900 text-base">Document Status</h2>
                  </div>
                  <button onClick={() => setShowDocumentsModal(true)} className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-md border transition-colors hover:bg-gray-50" style={{ borderColor: "#002d72", color: "#002d72" }}>
                    <FileText className="w-3.5 h-3.5" /> Manage Documents
                  </button>
                </div>
                <div className="px-6 py-5 space-y-4">
                    {availableDocs.length > 0 ? (
                      availableDocs.map((documentName) => (
                        <div key={documentName} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center">
                              <FileText className="w-4 h-4 text-gray-500" />
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-gray-800">{documentName}</p>
                            </div>
                          </div>
                          <span className="text-xs font-semibold text-green-600">
                            Available
                          </span>
                        </div>
                      ))
                    ) : (
                      <div className="rounded-lg border border-dashed border-gray-200 px-4 py-8 text-center">
                        <p className="text-sm font-semibold text-gray-700">No documents selected yet</p>
                        <p className="text-sm text-gray-500 mt-1">Complete the document setup to personalize this card.</p>
                      </div>
                    )}
                </div>
              </div>
        </div>

        {/* Recommended Schemes */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <div>
              <h2 className="font-bold text-gray-900 text-base">Recommended Schemes</h2>
              <p className="text-sm text-gray-500">Tailored to your profile · {filteredSchemes.length} matches found</p>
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
              ) : errorMessage ? (
                <div className="text-center py-12">
                  <p className="text-gray-600 font-medium">{errorMessage}</p>
                  <button
                    onClick={loadSchemes}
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
                <p className="text-gray-600 font-medium">No recommendations match your current settings.</p>
                <p className="text-sm text-gray-500 mt-1">Open Manage Recommendations and reset to default filters.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <RecommendationSettingsModal
        isOpen={showRecommendationModal}
        onClose={() => setShowRecommendationModal(false)}
        initialSettings={recommendationSettings}
        defaultSettings={defaultRecommendationSettings}
        sectorOptions={sectorOptions}
        onApply={handleApplyRecommendationSettings}
      />

      <UpdateProfileModal
        isOpen={showUpdateProfileModal}
        onClose={() => setShowUpdateProfileModal(false)}
        profile={profile}
        onSave={(updatedFields) => {
          setProfile((prev) => ({ ...prev, ...updatedFields }));
          setShowUpdateProfileModal(false);
        }}
      />

      <ManageDocumentsModal
        isOpen={showDocumentsModal}
        onClose={() => setShowDocumentsModal(false)}
        documentStatus={profile.documentStatus}
        onSave={(updatedDocs) => {
          setProfile((prev) => ({ ...prev, documentStatus: updatedDocs }));
          setShowDocumentsModal(false);
        }}
      />
    </div>
  );
}
