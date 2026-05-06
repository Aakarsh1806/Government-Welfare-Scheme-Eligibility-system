import { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import {
  Building2,
  Eye,
  EyeOff,
  User,
  Lock,
  Phone,
  Mail,
  CreditCard,
  ArrowLeft,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";
import { useUserProfile } from "../context/UserProfileContext";
import api from "../utils/api";

const categoryOptions = ["OBC", "SC", "ST", "General"];

const stateDistrictMap = {
  Telangana: ["Hyderabad", "Warangal", "Nizamabad", "Karimnagar", "Nalgonda"],
  "Andhra Pradesh": ["Vijayawada", "Visakhapatnam", "Guntur", "Nellore", "Tirupati"],
  Karnataka: ["Bengaluru", "Mysuru", "Mangaluru", "Belagavi", "Hubballi"],
  "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Salem", "Tiruchirappalli"],
};

const initialSignupState = {
  account: {
    username: "",
    email: "",
    password: "",
  },
  profile: {
    age: "",
    gender: "",
    monthlyIncome: "",
    state: "",
    district: "",
    category: "",
    mobile: "",
    aadhaar: "",
  },
};

export default function Auth() {
  const location = useLocation();
  const navigate = useNavigate();
  const { setProfile } = useUserProfile();
  const initialMode = location.state?.mode || "login";
  const initialRole = initialMode === "signup" ? "citizen" : (location.state?.role || "citizen");

  const [mode, setMode] = useState(initialMode);
  const [role, setRole] = useState(initialRole);
  const [showPass, setShowPass] = useState(false);
  const [signupStep, setSignupStep] = useState(1);
  const [form, setForm] = useState(initialSignupState);
  const [isTabAnimating, setIsTabAnimating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authError, setAuthError] = useState("");

  const isLogin = mode === "login";
  const availableDistricts = form.profile.state ? stateDistrictMap[form.profile.state] || [] : [];

  const switchMode = (nextMode) => {
    if (nextMode === mode) {
      return;
    }

    setIsTabAnimating(true);
    setMode(nextMode);

    if (nextMode === "signup") {
      setRole("citizen");
      setSignupStep(1);
    }

    window.setTimeout(() => {
      setIsTabAnimating(false);
    }, 220);
  };

  const handleStepOneSubmit = (e) => {
    e.preventDefault();
    setSignupStep(2);
  };

  const handleStepTwoSubmit = (e) => {
    e.preventDefault();
    const cleanAadhaar = form.profile.aadhaar.replace(/\D/g, '');
    const cleanMobile = form.profile.mobile.replace(/\D/g, '');

    setProfile((prev) => ({
      ...prev,
      username: form.account.username || prev.username,
      name: form.account.username || prev.name,
      email: form.account.email || prev.email,
      mobile: cleanMobile || prev.mobile,
      aadhaar: cleanAadhaar || prev.aadhaar,
      age: form.profile.age ? Number(form.profile.age) : prev.age,
      gender: form.profile.gender || prev.gender,
      monthlyIncome: form.profile.monthlyIncome ? Number(form.profile.monthlyIncome) : prev.monthlyIncome,
      state: form.profile.state || prev.state,
      district: form.profile.district || prev.district,
      category: form.profile.category || prev.category,
      onboardingCompleted: false,
    }));

    navigate("/document-setup", {
      state: {
        registrationData: {
          account: {
            username: form.account.username,
            email: form.account.email,
            password: form.account.password,
            role: "citizen",
          },
          profile: {
            age: Number(form.profile.age),
            gender: form.profile.gender,
            monthlyIncome: Number(form.profile.monthlyIncome),
            state: form.profile.state,
            district: form.profile.district,
            category: form.profile.category,
            mobile: cleanMobile,
            aadhaar: cleanAadhaar,
          },
        },
      },
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const login = async () => {
      try {
        setIsSubmitting(true);
        setAuthError("");

        const response = await api.post("/auth/login", {
          email: form.account.email,
          password: form.account.password,
        });

        const { token, user } = response.data || {};

        if (token) {
          window.localStorage.setItem("token", token);
        }

        if (user) {
          setProfile((prev) => ({
            ...prev,
            id: user.id,
            username: user.username || prev.username,
            name: user.full_name || user.name || prev.name,
            email: user.email || prev.email,
            role: user.role || prev.role,
          }));
        }

        if (token) {
          try {
            const profileResponse = await api.get("/user/profile", {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            });

            if (profileResponse.data?.profile) {
              setProfile((prev) => ({
                ...prev,
                ...profileResponse.data.profile,
              }));
            }
          } catch (profileError) {
            console.error("Profile hydration failed after login", profileError);
          }
        }

        if ((user?.role || role) === "admin") {
          navigate("/admin");
          return;
        }

        navigate("/dashboard");
      } catch (error) {
        console.error("Login failed", error);
        setAuthError(error.response?.data?.message || "Login failed. Please check your credentials.");
      } finally {
        setIsSubmitting(false);
      }
    };

    login();
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Back */}
        <Link to="/" className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
          {/* Header */}
          <div style={{ backgroundColor: "#002d72" }} className="px-8 py-7 text-center">
            <div className="w-14 h-14 bg-white bg-opacity-10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Building2 className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-2xl font-extrabold text-white">VikasLink</h1>
            <p className="text-blue-200 text-sm mt-1">
              {isLogin ? "Sign in to your account" : `Onboarding Step ${signupStep} of 3`}
            </p>
          </div>

          <div className="px-8 py-8">
            {/* Mode Toggle */}
            <div className="flex rounded-lg bg-gray-100 p-1 mb-7">
              {["login", "signup"].map((m) => (
                <button
                  key={m}
                  onClick={() => switchMode(m)}
                  className={`flex-1 py-2 rounded-md text-sm font-semibold transition-all capitalize ${
                    mode === m ? "bg-white shadow text-gray-900" : "text-gray-500"
                  }`}
                >
                  {m === "login" ? "Sign In" : "Register"}
                </button>
              ))}
            </div>

            {/* Role Toggle - Login only */}
            {isLogin && (
              <div className="flex border border-gray-200 rounded-lg overflow-hidden mb-7">
                {["citizen", "admin"].map((r) => (
                  <button
                    key={r}
                    onClick={() => setRole(r)}
                    className={`flex-1 py-3 text-sm font-semibold transition-colors capitalize ${
                      role === r
                        ? "text-blue-900 bg-blue-50"
                        : "text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    {r === "citizen" ? "Citizen" : "Administrator"}
                  </button>
                ))}
              </div>
            )}

              <div
                key={`${mode}-${signupStep}`}
                className={`transition-all duration-200 ${isTabAnimating ? "opacity-0 translate-y-1" : "opacity-100 translate-y-0"}`}
              >
              {isLogin ? (
                <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    {role === "admin" ? "Official Email ID" : "Email Address"}
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="email"
                      placeholder={role === "admin" ? "officer@telangana.gov.in" : "you@example.com"}
                      value={form.account.email}
                      onChange={e => setForm((prev) => ({ ...prev, account: { ...prev.account, email: e.target.value } }))}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type={showPass ? "text" : "password"}
                      placeholder={isLogin ? "Enter your password" : "Create a strong password"}
                      value={form.account.password}
                      onChange={e => setForm((prev) => ({ ...prev, account: { ...prev.account, password: e.target.value } }))}
                      className="w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2"
                      required
                    />
                    <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {isLogin && (
                  <div className="flex justify-end">
                    <a href="#" className="text-sm font-medium hover:underline" style={{ color: "#002d72" }}>
                      Forgot password?
                    </a>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 text-white font-bold rounded-lg text-sm transition-opacity mt-2"
                  style={{ backgroundColor: "#002d72" }}
                  onMouseEnter={e => e.currentTarget.style.opacity = "0.9"}
                  onMouseLeave={e => e.currentTarget.style.opacity = "1"}
                >
                  {isSubmitting ? "Signing In..." : role === "admin" ? "Sign In as Administrator" : "Sign In"}
                </button>
              </form>
              ) : (
              <>
                {signupStep === 1 ? (
                  <form onSubmit={handleStepOneSubmit} className="space-y-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Username</label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="text"
                          placeholder="Sri Aakarsh"
                          value={form.account.username}
                          onChange={e => setForm((prev) => ({ ...prev, account: { ...prev.account, username: e.target.value } }))}
                          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email Address</label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="email"
                          placeholder="you@example.com"
                          value={form.account.email}
                          onChange={e => setForm((prev) => ({ ...prev, account: { ...prev.account, email: e.target.value } }))}
                          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Password</label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type={showPass ? "text" : "password"}
                          placeholder="Create a strong password"
                          value={form.account.password}
                          onChange={e => setForm((prev) => ({ ...prev, account: { ...prev.account, password: e.target.value } }))}
                          className="w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2"
                          required
                        />
                        <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                          {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3.5 text-white font-bold rounded-lg text-sm transition-opacity mt-2 flex items-center justify-center gap-2"
                      style={{ backgroundColor: "#002d72" }}
                    >
                      Continue to Profile Details <ChevronRight className="w-4 h-4" />
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleStepTwoSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Age</label>
                        <input
                          type="number"
                          min="18"
                          value={form.profile.age}
                          onChange={(e) => setForm((prev) => ({ ...prev, profile: { ...prev.profile, age: e.target.value } }))}
                          className="w-full px-3 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2"
                          placeholder="34"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Gender</label>
                        <select
                          value={form.profile.gender}
                          onChange={(e) => setForm((prev) => ({ ...prev, profile: { ...prev.profile, gender: e.target.value } }))}
                          className="w-full px-3 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2"
                          required
                        >
                          <option value="">Select gender</option>
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Monthly Income</label>
                        <input
                          type="number"
                          min="0"
                          value={form.profile.monthlyIncome}
                          onChange={(e) => setForm((prev) => ({ ...prev, profile: { ...prev.profile, monthlyIncome: e.target.value } }))}
                          className="w-full px-3 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2"
                          placeholder="28000"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Category</label>
                        <select
                          value={form.profile.category}
                          onChange={(e) => setForm((prev) => ({ ...prev, profile: { ...prev.profile, category: e.target.value } }))}
                          className="w-full px-3 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2"
                          required
                        >
                          <option value="">Select category</option>
                          {categoryOptions.map((option) => (
                            <option key={option} value={option}>{option}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">State</label>
                        <select
                          value={form.profile.state}
                          onChange={(e) => setForm((prev) => ({
                            ...prev,
                            profile: {
                              ...prev.profile,
                              state: e.target.value,
                              district: "",
                            },
                          }))}
                          className="w-full px-3 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2"
                          required
                        >
                          <option value="">Select state</option>
                          {Object.keys(stateDistrictMap).map((stateName) => (
                            <option key={stateName} value={stateName}>{stateName}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">District</label>
                        <select
                          value={form.profile.district}
                          onChange={(e) => setForm((prev) => ({ ...prev, profile: { ...prev.profile, district: e.target.value } }))}
                          className="w-full px-3 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2"
                          required
                          disabled={!form.profile.state}
                        >
                          <option value="">Select district</option>
                          {availableDistricts.map((districtName) => (
                            <option key={districtName} value={districtName}>{districtName}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Mobile Number</label>
                        <div className="relative">
                          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                          <input
                            type="tel"
                            placeholder="+91 98765 43210"
                            value={form.profile.mobile}
                            onChange={e => setForm((prev) => ({ ...prev, profile: { ...prev.profile, mobile: e.target.value } }))}
                            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Aadhaar Number</label>
                        <div className="relative">
                          <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                          <input
                            type="text"
                            placeholder="XXXX XXXX XXXX"
                            maxLength={14}
                            value={form.profile.aadhaar}
                            onChange={e => setForm((prev) => ({ ...prev, profile: { ...prev.profile, aadhaar: e.target.value } }))}
                            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => setSignupStep(1)}
                        className="w-1/3 py-3.5 font-semibold rounded-lg text-sm border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
                      >
                        <ChevronLeft className="w-4 h-4" /> Back
                      </button>
                      <button
                        type="submit"
                        className="w-2/3 py-3.5 text-white font-bold rounded-lg text-sm transition-opacity flex items-center justify-center gap-2"
                        style={{ backgroundColor: "#002d72" }}
                      >
                        Continue to Document Checklist <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </form>
                )}
              </>
            )}
            {authError ? (
              <p className="mt-4 text-sm font-medium text-red-600" role="alert">
                {authError}
              </p>
            ) : null}
              </div>

            {!(isLogin && role === "admin") && (
              <p className="text-center text-sm text-gray-500 mt-6">
                {isLogin ? "Don't have an account?" : "Already registered?"}{" "}
                <button
                  onClick={() => {
                    const nextMode = isLogin ? "signup" : "login";
                    switchMode(nextMode);
                  }}
                  className="font-semibold hover:underline"
                  style={{ color: "#002d72" }}
                >
                  {isLogin ? "Register now" : "Sign in"}
                </button>
              </p>
            )}
          </div>
        </div>

        <p className="text-center text-xs text-gray-400 mt-6">
          🔒 This portal uses 256-bit SSL encryption. Your data is protected under the IT Act, 2000.
        </p>
      </div>
    </div>
  );
}
