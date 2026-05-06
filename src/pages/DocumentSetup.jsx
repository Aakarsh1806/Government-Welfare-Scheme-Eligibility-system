import { useMemo, useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { FileText, BadgeCheck, CreditCard, ScrollText, Landmark, CircleCheckBig, ArrowLeft } from "lucide-react";
import { useUserProfile, defaultProfile } from "../context/UserProfileContext";
import api from "../utils/api";

const documentOptions = [
  { label: "Aadhaar Card", key: "aadhaarCard", icon: CreditCard },
  { label: "PAN Card", key: "panCard", icon: BadgeCheck },
  { label: "Ration Card", key: "rationCard", icon: ScrollText },
  { label: "Income Certificate", key: "incomeCertificate", icon: FileText },
  { label: "Caste Certificate", key: "casteCertificate", icon: Landmark },
];

const buildInitialDocumentStatus = (profile) => {
  if (profile?.documentStatus) {
    return {
      ...defaultProfile.documentStatus,
      ...profile.documentStatus,
    };
  }

  const selected = profile?.selectedDocuments || [];

  return {
    aadhaarCard: selected.includes("Aadhaar Card"),
    panCard: selected.includes("PAN Card"),
    rationCard: selected.includes("Ration Card"),
    incomeCertificate: selected.includes("Income Certificate"),
    casteCertificate: selected.includes("Caste Certificate"),
  };
};

export default function DocumentSetup() {
  const location = useLocation();
  const navigate = useNavigate();
  const { profile, setProfile } = useUserProfile();
  const [documentStatus, setDocumentStatus] = useState(buildInitialDocumentStatus(profile));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const registrationData = location.state?.registrationData || null;

  const selectedCount = useMemo(
    () => Object.values(documentStatus).filter(Boolean).length,
    [documentStatus]
  );

  const selectedDocuments = useMemo(
    () => documentOptions.filter((document) => documentStatus[document.key]).map((document) => document.label),
    [documentStatus]
  );

  const toggleDocument = (documentKey) => {
    setDocumentStatus((prev) => ({
      ...prev,
      [documentKey]: !prev[documentKey],
    }));
  };

  const handleCompleteSetup = async () => {
    const accountPayload = registrationData?.account || {
      username: profile.username || profile.name || "",
      email: profile.email || "",
      password: "",
      role: "citizen",
    };

    const profilePayload = registrationData?.profile || {
      age: profile.age || 0,
      gender: profile.gender || "",
      monthlyIncome: profile.monthlyIncome || 0,
      state: profile.state || "",
      district: profile.district || "",
      category: profile.category || "",
      mobile: profile.mobile || "",
      aadhaar: profile.aadhaar || "",
    };

    const onboardingPayload = {
      account: accountPayload,
      profile: profilePayload,
      documents: documentStatus,
    };

    setIsSubmitting(true);

    try {
      const response = await api.post("/onboarding/register", onboardingPayload);

      const token = response.data?.token;
      if (token) {
        window.localStorage.setItem("token", token);
      }

      setProfile((prev) => ({
        ...prev,
        username: accountPayload.username || prev.username,
        name: accountPayload.username || prev.name,
        email: accountPayload.email || prev.email,
        age: profilePayload.age || prev.age,
        gender: profilePayload.gender || prev.gender,
        monthlyIncome: profilePayload.monthlyIncome || prev.monthlyIncome,
        state: profilePayload.state || prev.state,
        district: profilePayload.district || prev.district,
        category: profilePayload.category || prev.category,
        mobile: profilePayload.mobile || prev.mobile,
        aadhaar: profilePayload.aadhaar || prev.aadhaar,
        documentStatus,
        selectedDocuments,
        onboardingCompleted: true,
      }));

      navigate("/dashboard");
    } catch (error) {
      console.error("Onboarding failed:", error);
      const serverMessage = error.response?.data?.message || "Registration failed. Please try again.";
      alert(serverMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Link>
        </div>
      </div>

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 pb-28">
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-6 sm:px-8 py-6 border-b border-gray-100" style={{ backgroundColor: "#002d72" }}>
            <div className="flex items-center gap-3 text-white mb-2">
              <CircleCheckBig className="w-6 h-6" />
              <span className="text-sm font-semibold uppercase tracking-widest text-blue-100">Onboarding Step 3</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">Document Checklist</h1>
            <p className="text-sm text-blue-100 mt-2 max-w-2xl">
              Toggle the documents you currently have. VikasLink stores this as true/false values for onboarding.
            </p>
          </div>

          <div className="px-6 sm:px-8 py-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {documentOptions.map(({ label, key, icon: Icon }) => {
                const isSelected = documentStatus[key];

                return (
                  <label
                    key={key}
                    className={`flex items-center justify-between gap-4 rounded-xl border px-4 py-4 cursor-pointer transition-all ${
                      isSelected
                        ? "border-[#002d72] bg-blue-50 shadow-sm"
                        : "border-gray-200 bg-white hover:bg-gray-50"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-lg flex items-center justify-center" style={{ backgroundColor: isSelected ? "#dbeafe" : "#f3f4f6" }}>
                        <Icon className="w-5 h-5" style={{ color: "#002d72" }} />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{label}</p>
                        <p className="text-xs text-gray-500">Toggle on if you currently possess this document</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={isSelected}
                      onClick={() => toggleDocument(key)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        isSelected ? "bg-[#002d72]" : "bg-gray-300"
                      }`}
                    >
                      <span className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${isSelected ? "translate-x-5" : "translate-x-1"}`} />
                    </button>
                  </label>
                );
              })}
            </div>
          </div>
        </div>
      </main>

      <div className="fixed bottom-0 left-0 right-0 z-40 bg-[#002d72] border-t border-[#001f4d]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-4">
          <p className="text-sm font-semibold text-white">
            {selectedCount} {selectedCount === 1 ? "document" : "documents"} selected
          </p>
          <button
            onClick={handleCompleteSetup}
            disabled={isSubmitting}
            className="px-5 py-2.5 rounded-md text-sm font-semibold text-[#002d72] bg-white hover:bg-blue-50 transition-colors"
          >
            {isSubmitting ? "Submitting..." : "Complete Setup"}
          </button>
        </div>
      </div>
    </div>
  );
}
