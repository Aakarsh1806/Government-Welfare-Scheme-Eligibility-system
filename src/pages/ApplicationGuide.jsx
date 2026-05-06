import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ExternalLink, CheckCircle2, AlertCircle, Circle, ArrowLeft } from "lucide-react";
import { useUserProfile } from "../context/UserProfileContext";
import api from "../utils/api";

function RequiredDocuments({ requiredDocs, userDocuments, hasDocument }) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <ul className="space-y-3">
        {requiredDocs.map((doc, index) => {
          const isAvailable = hasDocument(doc);

          return (
            <li key={index} className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                {isAvailable ? (
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                ) : userDocuments.length > 0 ? (
                  <AlertCircle className="w-5 h-5 text-amber-500" />
                ) : (
                  <Circle className="w-5 h-5 text-gray-400" />
                )}
                <span className={isAvailable ? "text-gray-800" : "text-gray-600"}>{doc}</span>
              </div>
              <span
                className={`text-xs font-semibold px-2 py-1 rounded-full ${
                  isAvailable
                    ? "bg-green-100 text-green-800"
                    : userDocuments.length > 0
                      ? "bg-amber-100 text-amber-800"
                      : "bg-gray-100 text-gray-600"
                }`}
              >
                {isAvailable ? "Available" : "Needed"}
              </span>
            </li>
          );
        })}
        {requiredDocs.length === 0 && (
          <li className="text-gray-600">No required documents listed for this scheme.</li>
        )}
        {userDocuments.length === 0 && (
          <li className="text-xs text-gray-500 pt-2 border-t border-gray-100">
            Add your available documents in setup to get an accurate checklist.
          </li>
        )}
      </ul>
    </div>
  );
}

export default function ApplicationGuide() {
  const { schemeId } = useParams();
  const navigate = useNavigate();
  const { profile } = useUserProfile();
  const [scheme, setScheme] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const userDocuments = profile?.selectedDocuments || [];

  const normalizeDocName = (value) =>
    value
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");

  const hasDocument = (requiredDoc) => {
    const normalizedRequiredDoc = normalizeDocName(requiredDoc);
    return userDocuments.some((userDoc) => normalizeDocName(userDoc) === normalizedRequiredDoc);
  };

  const parseListField = (value) => {
    if (Array.isArray(value)) {
      return value;
    }

    if (typeof value === "string") {
      try {
        const parsed = JSON.parse(value || "[]");
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    }

    return [];
  };

  const applicationSteps = useMemo(
    () => parseListField(scheme?.application_steps),
    [scheme]
  );

  const requiredDocs = useMemo(
    () => parseListField(scheme?.required_docs),
    [scheme]
  );

  useEffect(() => {
    if (!schemeId) {
      return;
    }

    const load = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await api.get(`/schemes/${schemeId}`);
        setScheme(response.data?.scheme || null);
      } catch {
        setError("Scheme not found or failed to load.");
      } finally {
        setIsLoading(false);
      }
    };

    load();
  }, [schemeId]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600 font-medium">Loading scheme...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center">
          <p className="text-gray-600 font-medium">{error}</p>
        </div>
      </div>
    );
  }

  if (!scheme) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600 font-medium">Scheme not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div style={{ backgroundColor: "#002d72" }} className="px-4 py-6">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-blue-200 hover:text-white mb-4"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </button>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-white mb-2">{scheme.title}</h1>
              <p className="text-blue-200">{scheme.category}</p>
            </div>
            <a
              href={scheme.official_link || "#"}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 px-4 py-2 bg-yellow-400 text-yellow-900 font-semibold rounded-lg hover:bg-yellow-300 transition-colors"
            >
              <ExternalLink className="w-4 h-4" /> External Official Link
            </a>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* About this Scheme */}
        <section className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">About this Scheme</h2>
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <p className="text-gray-700 leading-relaxed">{scheme.detailed_info}</p>
          </div>
        </section>

        {/* Step-by-Step Instructions */}
        <section className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Step-by-Step Application Guide</h2>
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <ol className="list-decimal list-inside space-y-3 marker:font-semibold marker:text-blue-700">
              {applicationSteps.map((step, index) => (
                <li key={index} className="text-gray-700 leading-relaxed">
                  {step}
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Requirement Checklist */}
        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-4">Required Documents</h2>
          <RequiredDocuments
            requiredDocs={requiredDocs}
            userDocuments={userDocuments}
            hasDocument={hasDocument}
          />
        </section>
      </div>
    </div>
  );
}