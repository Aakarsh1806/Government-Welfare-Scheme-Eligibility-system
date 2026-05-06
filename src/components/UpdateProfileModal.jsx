import { useEffect, useState } from "react";
import { UserRound, XCircle } from "lucide-react";
import api from "../utils/api";

export default function UpdateProfileModal({ isOpen, onClose, profile, onSave }) {
  const [form, setForm] = useState({
    full_name: "",
    mobile_number: "",
    age: "",
    gender: "",
    monthly_income: "",
    state: "",
    district: "",
    category: "",
  });
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    setForm({
      full_name: profile.name || "",
      mobile_number: profile.mobile || "",
      age: profile.age ?? "",
      gender: profile.gender || "",
      monthly_income: profile.monthlyIncome ?? "",
      state: profile.state || "",
      district: profile.district || "",
      category: profile.category || "",
    });
    setErrorMessage("");
  }, [isOpen, profile]);

  if (!isOpen) {
    return null;
  }

  const handleFieldChange = (key, value) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const token = window.localStorage.getItem("token");
    if (!token) {
      setErrorMessage("You are not logged in.");
      return;
    }

    try {
      setIsSaving(true);
      setErrorMessage("");

      await api.put("/user/profile", form, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      onSave({
        name: form.full_name,
        mobile: form.mobile_number,
        age: form.age === "" ? null : Number(form.age),
        gender: form.gender,
        monthlyIncome: form.monthly_income === "" ? null : Number(form.monthly_income),
        state: form.state,
        district: form.district,
        category: form.category,
      });
    } catch (error) {
      console.error("Profile update failed", error);
      setErrorMessage(error?.response?.data?.message || "Failed to update profile.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl border border-gray-200 w-full max-w-2xl max-h-[90vh] overflow-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <UserRound className="w-5 h-5 text-[#002d72]" />
            Update Profile
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <XCircle className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input value={form.full_name} onChange={(e) => handleFieldChange("full_name", e.target.value)} placeholder="Full name" className="border border-gray-300 rounded-lg px-3 py-2.5 text-sm" />
            <input value={form.mobile_number} onChange={(e) => handleFieldChange("mobile_number", e.target.value)} placeholder="Mobile number" className="border border-gray-300 rounded-lg px-3 py-2.5 text-sm" />
            <input type="number" value={form.age} onChange={(e) => handleFieldChange("age", e.target.value)} placeholder="Age" className="border border-gray-300 rounded-lg px-3 py-2.5 text-sm" />
            <input value={form.gender} onChange={(e) => handleFieldChange("gender", e.target.value)} placeholder="Gender" className="border border-gray-300 rounded-lg px-3 py-2.5 text-sm" />
            <input type="number" value={form.monthly_income} onChange={(e) => handleFieldChange("monthly_income", e.target.value)} placeholder="Monthly income" className="border border-gray-300 rounded-lg px-3 py-2.5 text-sm" />
            <input value={form.category} onChange={(e) => handleFieldChange("category", e.target.value)} placeholder="Category" className="border border-gray-300 rounded-lg px-3 py-2.5 text-sm" />
            <input value={form.state} onChange={(e) => handleFieldChange("state", e.target.value)} placeholder="State" className="border border-gray-300 rounded-lg px-3 py-2.5 text-sm" />
            <input value={form.district} onChange={(e) => handleFieldChange("district", e.target.value)} placeholder="District" className="border border-gray-300 rounded-lg px-3 py-2.5 text-sm" />
          </div>

          {errorMessage ? <p className="text-sm text-red-600">{errorMessage}</p> : null}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold rounded-md border border-gray-300 text-gray-700 hover:bg-gray-100">Cancel</button>
            <button type="submit" disabled={isSaving} className="px-5 py-2.5 text-sm font-semibold text-white rounded-md hover:opacity-90" style={{ backgroundColor: "#002d72" }}>
              {isSaving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
