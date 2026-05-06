import { useEffect, useState } from "react";
import { FileText, BadgeCheck, CreditCard, ScrollText, Landmark, XCircle } from "lucide-react";
import api from "../utils/api";

const documentOptions = [
  { label: "Aadhaar Card", key: "aadhaarCard", icon: CreditCard },
  { label: "PAN Card", key: "panCard", icon: BadgeCheck },
  { label: "Ration Card", key: "rationCard", icon: ScrollText },
  { label: "Income Certificate", key: "incomeCertificate", icon: FileText },
  { label: "Caste Certificate", key: "casteCertificate", icon: Landmark },
];

export default function ManageDocumentsModal({ isOpen, onClose, documentStatus, onSave }) {
  const [draftStatus, setDraftStatus] = useState({
    aadhaarCard: false,
    panCard: false,
    rationCard: false,
    incomeCertificate: false,
    casteCertificate: false,
  });
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    setDraftStatus((prev) => ({
      ...prev,
      ...(documentStatus || {}),
    }));
    setErrorMessage("");
  }, [documentStatus, isOpen]);

  if (!isOpen) {
    return null;
  }

  const toggleDocument = (documentKey) => {
    setDraftStatus((prev) => ({
      ...prev,
      [documentKey]: !prev[documentKey],
    }));
  };

  const handleSave = async () => {
    const token = window.localStorage.getItem("token");
    if (!token) {
      setErrorMessage("You are not logged in.");
      return;
    }

    try {
      setIsSaving(true);
      setErrorMessage("");

      await api.put(
        "/user/documents",
        { documents: draftStatus },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      onSave(draftStatus);
    } catch (error) {
      console.error("Document update failed", error);
      setErrorMessage(error?.response?.data?.message || "Failed to update documents.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl border border-gray-200 w-full max-w-2xl max-h-[90vh] overflow-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">Manage Documents</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <XCircle className="w-6 h-6" />
          </button>
        </div>

        <div className="px-6 py-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {documentOptions.map(({ label, key, icon: Icon }) => {
              const isSelected = draftStatus[key];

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
                      <p className="text-xs text-gray-500">Toggle on if this document is available</p>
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

          {errorMessage ? <p className="text-sm text-red-600">{errorMessage}</p> : null}
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-semibold rounded-md border border-gray-300 text-gray-700 hover:bg-gray-100"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="px-5 py-2.5 text-sm font-semibold text-white rounded-md hover:opacity-90"
            style={{ backgroundColor: "#002d72" }}
          >
            {isSaving ? "Saving..." : "Save Documents"}
          </button>
        </div>
      </div>
    </div>
  );
}
