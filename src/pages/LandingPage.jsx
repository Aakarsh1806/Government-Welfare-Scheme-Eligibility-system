import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Wheat, GraduationCap, HeartPulse, HandHeart,
  Droplets, Home, Briefcase, ShieldCheck, ChevronRight,
  ArrowRight
} from "lucide-react";
import api from "../utils/api";

const categoryStyleMap = {
  Agriculture: { icon: Wheat, color: "#78350f", bg: "#fef3c7" },
  Education: { icon: GraduationCap, color: "#1e3a5f", bg: "#dbeafe" },
  Healthcare: { icon: HeartPulse, color: "#7f1d1d", bg: "#fee2e2" },
  Health: { icon: HeartPulse, color: "#7f1d1d", bg: "#fee2e2" },
  "Social Welfare": { icon: HandHeart, color: "#3b0764", bg: "#f3e8ff" },
  "Water & Sanitation": { icon: Droplets, color: "#0c4a6e", bg: "#e0f2fe" },
  Housing: { icon: Home, color: "#1c1917", bg: "#f5f5f4" },
  Employment: { icon: Briefcase, color: "#14532d", bg: "#dcfce7" },
  Finance: { icon: ShieldCheck, color: "#1e3a5f", bg: "#eff6ff" },
  "Insurance & Finance": { icon: ShieldCheck, color: "#1e3a5f", bg: "#eff6ff" },
};

const defaultCategoryStyle = { icon: ShieldCheck, color: "#1f2937", bg: "#f3f4f6" };

export default function LandingPage() {
  const navigate = useNavigate();
  const [categoryData, setCategoryData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const fetchLandingData = async () => {
    try {
      setIsLoading(true);
      setErrorMessage("");

      const schemesResponse = await api.get("/schemes/all");
      const grouped = {};

      (schemesResponse.data?.schemes || []).forEach((scheme) => {
        if (!scheme.category) {
          return;
        }

        if (!grouped[scheme.category]) {
          grouped[scheme.category] = [];
        }

        grouped[scheme.category].push(scheme.title);
      });

      setCategoryData(
        Object.entries(grouped).map(([title, titles]) => ({
          title,
          count: titles.length,
          schemes: titles.slice(0, 3),
        }))
      );
    } catch (error) {
      console.error("Failed to fetch landing page data", error);
      setCategoryData([]);
      setErrorMessage("Failed to load. Try again.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLandingData();
  }, []);

  const serviceCategories = useMemo(() => categoryData, [categoryData]);

  return (
    <div className="bg-white min-h-screen">
      {/* Hero Section */}
      <section style={{ backgroundColor: "#002d72" }} className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-tight mb-6">
            Helping you find the<br />
            <span className="text-yellow-400">services you need.</span>
          </h1>
          <p className="text-blue-200 text-lg mb-10 max-w-3xl mx-auto">
            VikasLink is an integrated multi-departmental benefit discovery framework designed to bridge the gap between citizens and government welfare. By centralizing eligibility mapping and document verification, we ensure that every eligible individual can access their rightful benefits with transparency and ease.
          </p>
        </div>
      </section>

      {/* Services Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="mb-10">
          <p className="text-sm font-semibold uppercase tracking-widest text-blue-700 mb-2">Browse by Category</p>
          <h2 className="text-3xl font-extrabold text-gray-900">Government Services</h2>
          <p className="text-gray-500 mt-2">Find schemes and benefits by department</p>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-gray-600 font-medium">Loading services...</p>
          </div>
        ) : errorMessage ? (
          <div className="text-center py-12">
            <p className="text-gray-600 font-medium">{errorMessage}</p>
            <button
              onClick={fetchLandingData}
              className="mt-3 text-sm font-medium text-[#002d72] hover:underline"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {serviceCategories.map(({ title, count, schemes: categorySchemes }) => {
              const { icon: Icon, color, bg } = categoryStyleMap[title] || defaultCategoryStyle;

              return (
                <div
                  key={title}
                  className="rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-all cursor-pointer group"
                  style={{ backgroundColor: "#fff" }}
                  onClick={() => navigate("/auth", { state: { mode: "login", role: "citizen" } })}
                >
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4" style={{ backgroundColor: bg }}>
                    <Icon className="w-6 h-6" style={{ color }} />
                  </div>
                  <h3 className="font-bold text-gray-900 text-lg mb-1">{title}</h3>
                  <p className="text-sm text-gray-500 mb-4">{count} schemes available</p>
                  <ul className="space-y-1 mb-4">
                    {categorySchemes.slice(0, 3).map((schemeTitle) => (
                      <li key={schemeTitle} className="text-sm text-gray-600 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-gray-300 flex-shrink-0" />
                        {schemeTitle}
                      </li>
                    ))}
                  </ul>
                  <div className="flex items-center gap-1 font-semibold text-sm group-hover:gap-2 transition-all" style={{ color: "#002d72" }}>
                    View All <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* How It Works */}
      <section className="bg-gray-50 py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-sm font-semibold uppercase tracking-widest text-blue-700 mb-2">Simple Process</p>
            <h2 className="text-3xl font-extrabold text-gray-900">How VikasLink works</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {[
              { step: "01", title: "Create your profile", desc: "Register with your Aadhaar and basic personal details in under 2 minutes." },
              { step: "02", title: "Discover matched schemes", desc: "Our system finds every central and state scheme you qualify for automatically." },
              { step: "03", title: "Apply in one click", desc: "Submit applications directly to the department — no office visit needed." },
            ].map(({ step, title, desc }) => (
              <div key={step} className="text-center">
                <div className="w-16 h-16 rounded-full text-white font-extrabold text-xl flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: "#002d72" }}>
                  {step}
                </div>
                <h3 className="font-bold text-gray-900 text-lg mb-2">{title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ backgroundColor: "#002d72" }} className="py-16 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl font-extrabold text-white mb-4">Start accessing your benefits today</h2>
          <p className="text-blue-200 mb-8">Create a free account and discover schemes you may be missing.</p>
          <button
            onClick={() => navigate("/auth", { state: { mode: "signup" } })}
            className="px-8 py-4 bg-yellow-400 text-yellow-900 font-bold rounded-xl text-lg hover:bg-yellow-300 transition-colors"
          >
            Register for Free <ChevronRight className="inline w-5 h-5" />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-8 px-4">
        <div className="max-w-7xl mx-auto border-t border-gray-800 pt-6 text-center text-xs text-gray-500">
          © 2026 VikasLink · All rights reserved
        </div>
      </footer>
    </div>
  );
}
