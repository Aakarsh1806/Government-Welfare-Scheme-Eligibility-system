import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { ChevronDown, Building2, User, Menu, X } from "lucide-react";

export default function Navbar() {
  const [loginOpen, setLoginOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogin = (type) => {
    setLoginOpen(false);
    navigate("/auth", { state: { mode: "login", role: type } });
  };

  const handleSignOut = () => {
    navigate("/");
  };

  // Dashboard navbar - simplified to only show logo and sign out
  if (location.pathname.startsWith("/dashboard")) {
    return (
      <header className="sticky top-0 z-50 bg-white shadow-sm" style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 flex-shrink-0">
              <div className="w-8 h-8 rounded-md flex items-center justify-center" style={{ backgroundColor: "#002d72" }}>
                <Building2 className="w-4 h-4 text-white" />
              </div>
              <span className="text-lg font-bold tracking-tight" style={{ color: "#002d72" }}>
                VikasLink
              </span>
            </Link>

            {/* Sign Out */}
            <div className="flex items-center">
              <button onClick={handleSignOut} className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </header>
    );
  }

  // Full navbar for landing page
  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-md flex items-center justify-center" style={{ backgroundColor: "#002d72" }}>
              <Building2 className="w-4 h-4 text-white" />
            </div>
            <div className="flex flex-col leading-none">
              <span className="text-lg font-semibold tracking-tight" style={{ color: "#002d72" }}>
                VikasLink
              </span>
              <span className="text-[10px] text-gray-500 tracking-widest uppercase font-medium">
                Government Services Portal
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-2">
            <Link
              to="/auth"
              state={{ mode: "signup" }}
              className="px-4 py-2 text-sm font-semibold rounded-md border-2 transition-colors"
              style={{ borderColor: "#002d72", color: "#002d72" }}
              onMouseEnter={e => { e.currentTarget.style.backgroundColor = "#002d72"; e.currentTarget.style.color = "#fff"; }}
              onMouseLeave={e => { e.currentTarget.style.backgroundColor = "transparent"; e.currentTarget.style.color = "#002d72"; }}
            >
              Sign Up
            </Link>

            {/* Login Dropdown */}
            <div className="relative">
              <button
                onClick={() => setLoginOpen(!loginOpen)}
                className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white rounded-md transition-opacity"
                style={{ backgroundColor: "#002d72" }}
                onMouseEnter={e => e.currentTarget.style.opacity = "0.9"}
                onMouseLeave={e => e.currentTarget.style.opacity = "1"}
              >
                Login
                <ChevronDown className={`w-4 h-4 transition-transform ${loginOpen ? "rotate-180" : ""}`} />
              </button>

              {loginOpen && (
                <div className="absolute right-0 mt-2 w-52 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
                  <button
                    onClick={() => handleLogin("citizen")}
                    className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-900 transition-colors"
                  >
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                      <User className="w-4 h-4 text-blue-700" />
                    </div>
                    <div className="text-left">
                      <p className="font-semibold text-gray-800">Citizen Login</p>
                      <p className="text-xs text-gray-500">Access your services</p>
                    </div>
                  </button>
                  <div className="border-t border-gray-100 mx-2" />
                  <button
                    onClick={() => handleLogin("admin")}
                    className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-900 transition-colors"
                  >
                    <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center">
                      <Building2 className="w-4 h-4 text-indigo-700" />
                    </div>
                    <div className="text-left">
                      <p className="font-semibold text-gray-800">Administrator</p>
                      <p className="text-xs text-gray-500">Official portal</p>
                    </div>
                  </button>
                </div>
              )}
            </div>
          </nav>

          {/* Mobile Menu Toggle */}
          <button className="md:hidden p-2" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="w-6 h-6" style={{ color: "#002d72" }} /> : <Menu className="w-6 h-6" style={{ color: "#002d72" }} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-gray-200 px-4 py-4 space-y-3">
          <Link to="/auth" state={{ mode: "signup" }} className="block w-full text-center py-2.5 border-2 rounded-md font-semibold text-sm" style={{ borderColor: "#002d72", color: "#002d72" }}>
            Sign Up
          </Link>
          <button onClick={() => handleLogin("citizen")} className="block w-full text-center py-2.5 rounded-md font-semibold text-sm text-white" style={{ backgroundColor: "#002d72" }}>
            Citizen Login
          </button>
          <button onClick={() => handleLogin("admin")} className="block w-full text-center py-2.5 rounded-md font-semibold text-sm text-white bg-indigo-700">
            Administrator Login
          </button>
        </div>
      )}

      {loginOpen && (
        <div className="fixed inset-0 z-40" onClick={() => setLoginOpen(false)} />
      )}

      {filterOpen && (
        <div className="fixed inset-0 z-40" onClick={() => setFilterOpen(false)} />
      )}
    </header>
  );
}
