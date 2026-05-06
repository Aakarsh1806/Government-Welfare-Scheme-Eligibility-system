import { createContext, useContext, useEffect, useMemo, useState } from "react";
import api from "../utils/api";

const STORAGE_KEY = "vikaslink_user_profile";

const defaultProfile = {
  username: "",
  name: "",
  email: "",
  mobile: "",
  aadhaar: "",
  age: null,
  gender: "",
  monthlyIncome: null,
  state: "",
  district: "",
  category: "",
  onboardingCompleted: false,
  documentStatus: {
    aadhaarCard: false,
    panCard: false,
    rationCard: false,
    incomeCertificate: false,
    casteCertificate: false,
  },
  selectedDocuments: [],
  preferredSectors: [],
};

const UserProfileContext = createContext(null);

function loadProfile() {
  if (typeof window === "undefined") {
    return defaultProfile;
  }

  try {
    const storedValue = window.localStorage.getItem(STORAGE_KEY);
    if (!storedValue) return defaultProfile;

    return {
      ...defaultProfile,
      ...JSON.parse(storedValue),
    };
  } catch {
    return defaultProfile;
  }
}

function normalizeBackendProfile(profile = {}) {
  const documentNameToKey = {
    "Aadhaar Card": "aadhaarCard",
    "PAN Card": "panCard",
    "Ration Card": "rationCard",
    "Income Certificate": "incomeCertificate",
    "Caste Certificate": "casteCertificate",
  };

  const documentStatus = {};
  const rawDocumentStatus = profile.documentStatus || {};
  const rawPreferredSectors = profile.preferredSectors ?? profile.preferred_sectors ?? [];

  const preferredSectors = (Array.isArray(rawPreferredSectors)
    ? rawPreferredSectors
    : String(rawPreferredSectors || '').split(','))
    .map((sector) => String(sector || '').trim())
    .filter(Boolean);

  Object.entries(rawDocumentStatus).forEach(([name, isAvailable]) => {
    const key = documentNameToKey[name] || name;
    documentStatus[key] = Boolean(isAvailable);
  });

  return {
    ...defaultProfile,
    ...profile,
    name: profile.name || profile.full_name || profile.username || defaultProfile.name,
    mobile: profile.mobile || profile.mobile_number || defaultProfile.mobile,
    aadhaar: profile.aadhaar || profile.aadhaar_number || defaultProfile.aadhaar,
    monthlyIncome: profile.monthlyIncome ?? profile.monthly_income ?? defaultProfile.monthlyIncome,
    documentStatus: {
      ...defaultProfile.documentStatus,
      ...documentStatus,
    },
    selectedDocuments: Object.entries(documentStatus)
      .filter(([, isAvailable]) => isAvailable)
      .map(([key]) => key),
    preferredSectors,
  };
}

export function UserProfileProvider({ children }) {
  const [profile, setProfile] = useState(loadProfile);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    const token = window.localStorage.getItem("token");

    if (!token) {
      return;
    }

    const fetchProfile = async () => {
      try {
        const response = await api.get("/user/profile", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.data?.profile) {
          setProfile(normalizeBackendProfile(response.data.profile));
        }
      } catch (error) {
        console.error("Failed to fetch user profile", error);
      }
    };

    fetchProfile();
  }, []);

  const value = useMemo(
    () => ({
      profile,
      setProfile,
    }),
    [profile]
  );

  return <UserProfileContext.Provider value={value}>{children}</UserProfileContext.Provider>;
}

export function useUserProfile() {
  const context = useContext(UserProfileContext);

  if (!context) {
    throw new Error("useUserProfile must be used within a UserProfileProvider");
  }

  return context;
}

export { defaultProfile };