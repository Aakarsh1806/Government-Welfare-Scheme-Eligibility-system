import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import LandingPage from "./pages/LandingPage";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import AdminPortal from "./pages/AdminPortal";
import ApplicationGuide from "./pages/ApplicationGuide";
import FilterSection from "./pages/FilterSection";
import CompareSection from "./pages/CompareSection";
import DocumentSetup from "./pages/DocumentSetup";
import { UserProfileProvider } from "./context/UserProfileContext";

function AppLayout() {
  const location = useLocation();
  const hideNavbar =
    location.pathname === "/auth" ||
    location.pathname === "/document-setup" ||
    location.pathname.startsWith("/apply/");

  return (
    <div className="min-h-screen flex flex-col">
      {!hideNavbar && <Navbar />}
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/document-setup" element={<DocumentSetup />} />
          <Route path="/dashboard/filter" element={<FilterSection />} />
          <Route path="/dashboard/compare" element={<CompareSection />} />
          <Route path="/admin" element={<AdminPortal />} />
          <Route path="/apply/:schemeId" element={<ApplicationGuide />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <UserProfileProvider>
      <BrowserRouter>
        <AppLayout />
      </BrowserRouter>
    </UserProfileProvider>
  );
}
