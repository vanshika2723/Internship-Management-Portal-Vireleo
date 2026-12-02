
import { useEffect, useState } from "react";
import {
  FileText,
  Download,
  CalendarDays,
  Building2,
  Clock,
  ShieldCheck,
  AlertCircle,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function MyOfferLetter() {
  const [letters, setLetters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState("");
  const [error, setError] = useState("");

  const token = localStorage.getItem("vimp_token");

  const fetchOfferLetters = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/offer-letters/my`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch offer letters");
      }

      setLetters(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOfferLetters();
  }, []);

  const handleDownload = async (id, referenceNo) => {
    try {
      setDownloading(id);

      const response = await fetch(
        `${API_URL}/offer-letters/download/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "PDF download failed");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = `${referenceNo || "Offer-Letter"}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert(err.message);
    } finally {
      setDownloading("");
    }
  };

  const formatDate = (date) => {
    if (!date) return "Not specified";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[350px]">
        <LoaderCircle className="animate-spin text-indigo-600" size={32} />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            My Offer Letter
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            View and download your official internship offer letter.
          </p>
        </div>

        <button
          onClick={fetchOfferLetters}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-sm font-medium"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-100 text-red-700 flex gap-3">
          <AlertCircle size={20} />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {!error && letters.length === 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
          <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-4">
            <FileText size={30} />
          </div>

          <h2 className="text-lg font-semibold text-slate-900">
            No Offer Letter Available
          </h2>

          <p className="text-sm text-slate-500 mt-2 max-w-md mx-auto">
            Your offer letter will appear here once it has been issued by the
            administrator after trial approval.
          </p>
        </div>
      )}

      {letters.map((letter) => {
        const isRevoked = letter.status === "Revoked";

        return (
          <div
            key={letter._id}
            className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm"
          >
            <div className="p-5 md:p-7">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <FileText size={25} />
                  </div>

                  <div>
                    <h2 className="font-bold text-slate-900">
                      Internship Offer Letter
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                      {letter.referenceNo}
                    </p>
                  </div>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold w-fit ${
                    isRevoked
                      ? "bg-red-50 text-red-600"
                      : "bg-green-50 text-green-700"
                  }`}
                >
                  {isRevoked ? (
                    <AlertCircle size={14} />
                  ) : (
                    <ShieldCheck size={14} />
                  )}
                  {letter.status}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-7">
                <div>
                  <p className="text-xs text-slate-400 mb-1">Intern Name</p>
                  <p className="font-semibold text-slate-800">
                    {letter.internName || "Not specified"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400 mb-1">Department</p>
                  <p className="font-semibold text-slate-800 flex items-center gap-2">
                    <Building2 size={15} className="text-slate-400" />
                    {letter.department || "Not specified"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400 mb-1">
                    Internship Type
                  </p>
                  <p className="font-semibold text-slate-800">
                    {letter.internshipType || "Not specified"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400 mb-1">Duration</p>
                  <p className="font-semibold text-slate-800 flex items-center gap-2">
                    <Clock size={15} className="text-slate-400" />
                    {letter.internshipDuration || "Not specified"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400 mb-1">Start Date</p>
                  <p className="font-semibold text-slate-800 flex items-center gap-2">
                    <CalendarDays size={15} className="text-slate-400" />
                    {formatDate(letter.startDate)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400 mb-1">
                    Expected End Date
                  </p>
                  <p className="font-semibold text-slate-800">
                    {formatDate(letter.expectedEndDate)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400 mb-1">
                    Authorized Signatory
                  </p>
                  <p className="font-semibold text-slate-800">
                    {letter.authorizedSignatory || "Not specified"}
                  </p>
                </div>
              </div>

              {letter.terms && (
                <div className="mt-6 p-4 bg-slate-50 rounded-xl">
                  <p className="text-xs font-semibold text-slate-500 mb-2">
                    TERMS AND CONDITIONS
                  </p>
                  <p className="text-sm text-slate-700 whitespace-pre-line">
                    {letter.terms}
                  </p>
                </div>
              )}

              {isRevoked && (
                <div className="mt-5 p-4 bg-red-50 border border-red-100 rounded-xl">
                  <p className="text-sm font-semibold text-red-700">
                    Offer Letter Revoked
                  </p>
                  <p className="text-sm text-red-600 mt-1">
                    Reason: {letter.revokeReason || "Not specified"}
                  </p>
                  {letter.revokedAt && (
                    <p className="text-xs text-red-500 mt-2">
                      Revoked on: {formatDate(letter.revokedAt)}
                    </p>
                  )}
                </div>
              )}

              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 mt-6 pt-5 border-t border-slate-100">
                <p className="text-xs text-slate-400">
                  Issued on: {formatDate(letter.createdAt)}
                </p>

                <button
                  onClick={() =>
                    handleDownload(letter._id, letter.referenceNo)
                  }
                  disabled={isRevoked || downloading === letter._id}
                  className={`flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition ${
                    isRevoked
                      ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                      : "bg-indigo-600 text-white hover:bg-indigo-700"
                  }`}
                >
                  {downloading === letter._id ? (
                    <LoaderCircle size={17} className="animate-spin" />
                  ) : (
                    <Download size={17} />
                  )}
                  {isRevoked
                    ? "Download Unavailable"
                    : downloading === letter._id
                    ? "Downloading..."
                    : "Download PDF"}
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
