
import { useEffect, useState } from "react";
import {
  Award,
  Download,
  LoaderCircle,
  ShieldCheck,
  CalendarDays,
  FileText,
  AlertCircle,
} from "lucide-react";

const API = "http://localhost:5000/api/certificates";

export default function MyCertificates() {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState("");
  const [error, setError] = useState("");

  const token = localStorage.getItem("vimp_token");

  const fetchCertificates = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await fetch(`${API}/my`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to load certificates");
      }

      setCertificates(
        Array.isArray(data)
          ? data
          : data.certificates || data.data || []
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCertificates();
  }, []);

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const downloadCertificate = async (certificate) => {
    try {
      setDownloading(certificate._id);
      setError("");

      const res = await fetch(
        `${API}/download/${certificate._id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Certificate download failed");
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = `${certificate.certificateId || "Certificate"}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message);
    } finally {
      setDownloading("");
    }
  };

  return (
    <div className="min-h-screen w-full bg-slate-50 px-3 py-5 sm:px-4 lg:px-5">
      <div className="w-full max-w-none space-y-6">

        {/* Header */}
        <div>
          <p className="text-sm font-medium text-violet-600">
            Intern Workspace
          </p>

          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
            My Certificates
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            View and download your officially issued internship certificates.
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="flex justify-center rounded-2xl border border-slate-200 bg-white py-20">
            <LoaderCircle
              size={30}
              className="animate-spin text-violet-600"
            />
          </div>
        ) : certificates.length === 0 ? (
          /* Empty State */
          <div className="rounded-2xl border border-slate-200 bg-white px-5 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-50">
              <Award size={32} className="text-violet-500" />
            </div>

            <h2 className="mt-5 text-lg font-semibold text-slate-900">
              No Certificates Available
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
              Your certificate will appear here after successful internship
              completion and final Admin approval.
            </p>
          </div>
        ) : (
          /* Certificate List */
          <div className="grid w-full grid-cols-1 gap-5 md:grid-cols-2">
            {certificates.map((certificate) => (
              <div
                key={certificate._id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <div className="flex items-center justify-between border-b border-slate-100 bg-violet-50/50 p-5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-violet-600 shadow-sm">
                    <Award size={26} />
                  </div>

                  <span
                    className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold ${
                      certificate.status === "Issued"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    <ShieldCheck size={14} />
                    {certificate.status}
                  </span>
                </div>

                <div className="space-y-4 p-5">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      Internship Completion Certificate
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      {certificate.internName || "Intern"}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <FileText size={18} className="mt-0.5 text-violet-500" />
                      <div>
                        <p className="text-xs text-slate-400">
                          Certificate ID
                        </p>
                        <p className="text-sm font-semibold text-slate-700">
                          {certificate.certificateId}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <CalendarDays
                        size={18}
                        className="mt-0.5 text-violet-500"
                      />
                      <div>
                        <p className="text-xs text-slate-400">
                          Internship Period
                        </p>
                        <p className="text-sm font-medium text-slate-700">
                          {formatDate(certificate.startDate)} -{" "}
                          {formatDate(certificate.endDate)}
                        </p>
                      </div>
                    </div>

                    <div>
                      <p className="text-xs text-slate-400">Department</p>
                      <p className="text-sm font-medium text-slate-700">
                        {certificate.department || "Not assigned"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-400">Issue Date</p>
                      <p className="text-sm font-medium text-slate-700">
                        {formatDate(certificate.issueDate)}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => downloadCertificate(certificate)}
                    disabled={
                      downloading === certificate._id ||
                      certificate.status !== "Issued"
                    }
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {downloading === certificate._id ? (
                      <>
                        <LoaderCircle size={18} className="animate-spin" />
                        Downloading...
                      </>
                    ) : (
                      <>
                        <Download size={18} />
                        Download Certificate PDF
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
