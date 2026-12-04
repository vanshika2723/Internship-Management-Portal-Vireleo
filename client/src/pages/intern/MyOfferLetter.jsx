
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

      setLetters(
        Array.isArray(data)
          ? data
          : data.offerLetters || data.data || []
      );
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
      setError("");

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
      setError(err.message || "PDF download failed");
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
      <div className="flex min-h-[350px] w-full items-center justify-center bg-slate-50">
        <LoaderCircle
          className="animate-spin text-indigo-600"
          size={32}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full space-y-6 bg-slate-50 px-3 py-5 sm:px-4 lg:px-5">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            My Offer Letter
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            View and download your official internship offer letter.
          </p>
        </div>

        <button
          onClick={fetchOfferLetters}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-red-700">
          <AlertCircle size={20} />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* Empty State */}
      {!error && letters.length === 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <FileText size={30} />
          </div>

          <h2 className="text-lg font-semibold text-slate-900">
            No Offer Letter Available
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
            Your offer letter will appear here once it has been issued by the
            administrator after trial approval.
          </p>
        </div>
      )}

      {/* Offer Letters */}
      <div className="w-full space-y-5">
        {letters.map((letter) => {
          const isRevoked = letter.status === "Revoked";

          return (
            <div
              key={letter._id}
              className="w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            >
              <div className="p-5 md:p-7">

                {/* Card Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                      <FileText size={25} />
                    </div>

                    <div>
                      <h2 className="font-bold text-slate-900">
                        Internship Offer Letter
                      </h2>

                      <p className="mt-1 text-xs text-slate-500">
                        {letter.referenceNo}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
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

                {/* Offer Details */}
                <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">

                  <div>
                    <p className="mb-1 text-xs text-slate-400">
                      Intern Name
                    </p>
                    <p className="font-semibold text-slate-800">
                      {letter.internName || "Not specified"}
                    </p>
                  </div>

                  <div>
                    <p className="mb-1 text-xs text-slate-400">
                      Department
                    </p>
                    <p className="flex items-center gap-2 font-semibold text-slate-800">
                      <Building2 size={15} className="text-slate-400" />
                      {letter.department || "Not specified"}
                    </p>
                  </div>

                  <div>
                    <p className="mb-1 text-xs text-slate-400">
                      Internship Type
                    </p>
                    <p className="font-semibold text-slate-800">
                      {letter.internshipType || "Not specified"}
                    </p>
                  </div>

                  <div>
                    <p className="mb-1 text-xs text-slate-400">
                      Duration
                    </p>
                    <p className="flex items-center gap-2 font-semibold text-slate-800">
                      <Clock size={15} className="text-slate-400" />
                      {letter.internshipDuration || "Not specified"}
                    </p>
                  </div>

                  <div>
                    <p className="mb-1 text-xs text-slate-400">
                      Start Date
                    </p>
                    <p className="flex items-center gap-2 font-semibold text-slate-800">
                      <CalendarDays size={15} className="text-slate-400" />
                      {formatDate(letter.startDate)}
                    </p>
                  </div>

                  <div>
                    <p className="mb-1 text-xs text-slate-400">
                      Expected End Date
                    </p>
                    <p className="font-semibold text-slate-800">
                      {formatDate(letter.expectedEndDate)}
                    </p>
                  </div>

                  <div>
                    <p className="mb-1 text-xs text-slate-400">
                      Authorized Signatory
                    </p>
                    <p className="font-semibold text-slate-800">
                      {letter.authorizedSignatory || "Not specified"}
                    </p>
                  </div>
                </div>

                {/* Terms */}
                {letter.terms && (
                  <div className="mt-6 rounded-xl bg-slate-50 p-4">
                    <p className="mb-2 text-xs font-semibold text-slate-500">
                      TERMS AND CONDITIONS
                    </p>

                    <p className="whitespace-pre-line text-sm text-slate-700">
                      {letter.terms}
                    </p>
                  </div>
                )}

                {/* Revoked Notice */}
                {isRevoked && (
                  <div className="mt-5 rounded-xl border border-red-100 bg-red-50 p-4">
                    <p className="text-sm font-semibold text-red-700">
                      Offer Letter Revoked
                    </p>

                    <p className="mt-1 text-sm text-red-600">
                      Reason: {letter.revokeReason || "Not specified"}
                    </p>

                    {letter.revokedAt && (
                      <p className="mt-2 text-xs text-red-500">
                        Revoked on: {formatDate(letter.revokedAt)}
                      </p>
                    )}
                  </div>
                )}

                {/* Footer */}
                <div className="mt-6 flex flex-col justify-between gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center">
                  <p className="text-xs text-slate-400">
                    Issued on: {formatDate(letter.createdAt)}
                  </p>

                  <button
                    onClick={() =>
                      handleDownload(letter._id, letter.referenceNo)
                    }
                    disabled={isRevoked || downloading === letter._id}
                    className={`flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition ${
                      isRevoked
                        ? "cursor-not-allowed bg-slate-100 text-slate-400"
                        : "bg-indigo-600 text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                    }`}
                  >
                    {downloading === letter._id ? (
                      <LoaderCircle
                        size={17}
                        className="animate-spin"
                      />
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
    </div>
  );
}
