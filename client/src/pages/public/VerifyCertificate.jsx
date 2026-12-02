
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  ShieldCheck,
  ShieldX,
  Search,
  Award,
  Loader2,
  CalendarDays,
  Building2,
  ArrowLeft,
} from "lucide-react";

const API =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function VerifyCertificate() {
  const { certificateId: urlCertificateId } = useParams();

  const [certificateId, setCertificateId] = useState(
    urlCertificateId || ""
  );
  const [certificate, setCertificate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState("");

  const verifyCertificate = async (id) => {
    if (!id.trim()) {
      setError("Please enter a certificate ID.");
      return;
    }

    setLoading(true);
    setError("");
    setCertificate(null);
    setSearched(false);

    try {
      const response = await fetch(
        `${API}/certificates/verify/${encodeURIComponent(
          id.trim()
        )}`
      );

      const data = await response.json();

      setSearched(true);

      if (!response.ok) {
        setCertificate({
          valid: false,
          status: "Invalid",
          message: data.message || "Certificate not found.",
        });
      } else {
        setCertificate(data);
      }
    } catch (err) {
      setError("Unable to connect to verification server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (urlCertificateId) {
      verifyCertificate(urlCertificateId);
    }
  }, [urlCertificateId]);

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    verifyCertificate(certificateId);
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-3xl">

        {/* Header */}
        <div className="mb-10 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
            <Award size={34} />
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            VIRELEO
          </h1>

          <p className="mt-2 text-sm font-semibold tracking-widest text-violet-700">
            CERTIFICATE VERIFICATION
          </p>

          <p className="mx-auto mt-4 max-w-lg text-sm leading-6 text-slate-500">
            Verify the authenticity of an internship completion
            certificate issued by VIRELEO.
          </p>
        </div>

        {/* Search */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <form onSubmit={handleSubmit}>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Certificate ID
            </label>

            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                value={certificateId}
                onChange={(e) => setCertificateId(e.target.value)}
                placeholder="Enter certificate ID (e.g. VIR-2026-XXXXXXXX)"
                className="min-w-0 flex-1 rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
              />

              <button
                type="submit"
                disabled={loading}
                className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Search size={18} />
                )}
                Verify
              </button>
            </div>
          </form>

          {error && (
            <p className="mt-3 text-sm font-medium text-red-600">
              {error}
            </p>
          )}
        </div>

        {/* Result */}
        {searched && certificate && (
          <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div
              className={`flex items-center gap-4 border-b p-6 ${
                certificate.valid
                  ? "border-green-100 bg-green-50"
                  : certificate.status === "Revoked"
                  ? "border-red-100 bg-red-50"
                  : "border-slate-200 bg-slate-100"
              }`}
            >
              {certificate.valid ? (
                <ShieldCheck className="text-green-600" size={34} />
              ) : (
                <ShieldX className="text-red-600" size={34} />
              )}

              <div>
                <h2
                  className={`text-lg font-bold ${
                    certificate.valid
                      ? "text-green-800"
                      : "text-red-800"
                  }`}
                >
                  {certificate.valid
                    ? "Certificate Verified"
                    : certificate.status === "Revoked"
                    ? "Certificate Revoked"
                    : "Invalid Certificate"}
                </h2>

                <p className="mt-1 text-sm text-slate-600">
                  {certificate.valid
                    ? "This certificate is authentic and currently valid."
                    : certificate.message ||
                      "This certificate is not currently valid."}
                </p>
              </div>
            </div>

            {certificate.valid && (
              <div className="space-y-5 p-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Certificate Holder
                  </p>
                  <h3 className="mt-1 text-2xl font-bold text-slate-900">
                    {certificate.internName}
                  </h3>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="flex items-start gap-3">
                    <Building2 className="mt-1 text-violet-600" size={20} />
                    <div>
                      <p className="text-xs text-slate-400">Department</p>
                      <p className="mt-1 font-semibold text-slate-800">
                        {certificate.department || "Not specified"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <CalendarDays className="mt-1 text-violet-600" size={20} />
                    <div>
                      <p className="text-xs text-slate-400">Issue Date</p>
                      <p className="mt-1 font-semibold text-slate-800">
                        {formatDate(certificate.issueDate)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-400">
                    Certificate ID
                  </p>
                  <p className="mt-1 break-all font-semibold text-slate-800">
                    {certificate.certificateId}
                  </p>
                </div>
              </div>
            )}

            {certificate.status === "Revoked" && (
              <div className="p-6">
                <p className="text-sm text-slate-600">
                  This certificate has been revoked by VIRELEO and
                  is no longer valid.
                </p>
                <p className="mt-2 break-all text-xs text-slate-400">
                  Certificate ID: {certificate.certificateId}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="mt-10 text-center">
          <p className="text-xs text-slate-400">
            VIRELEO Internship Management Portal
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Official Certificate Verification System
          </p>
        </div>
      </div>
    </div>
  );
}
