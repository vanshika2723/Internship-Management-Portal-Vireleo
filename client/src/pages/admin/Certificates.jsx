import { useEffect, useState } from "react";
import {
  Award,
  Search,
  Download,
  ShieldCheck,
  ShieldAlert,
  Plus,
  X,
  Loader2,
  RefreshCw,
  Ban,
  CalendarDays,
} from "lucide-react";

import {
  getActiveInterns,
  getAllCertificates,
  issueCertificate,
  revokeCertificate,
  downloadCertificate,
} from "../../services/certificateAPI";

export default function Certificates() {
  const [interns, setInterns] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [downloadingId, setDownloadingId] = useState(null);
  const [revokingId, setRevokingId] = useState(null);

  const [form, setForm] = useState({
    internId: "",
    startDate: "",
    endDate: "",
    skillsSummary: "",
    authorizedSignatory: "",
  });

  const [revokeReason, setRevokeReason] = useState("");

  // Load data
  const loadData = async () => {
    try {
      setLoading(true);

      const [internResponse, certificateResponse] =
        await Promise.all([
          getActiveInterns(),
          getAllCertificates(),
        ]);

      setInterns(internResponse.data.interns || []);

      setCertificates(
        Array.isArray(certificateResponse.data)
          ? certificateResponse.data
          : []
      );
    } catch (error) {
      console.error("Certificate data loading error:", error);
      alert("Failed to load certificate data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Statistics
  const issuedCount = certificates.filter(
    (certificate) => certificate.status === "Issued"
  ).length;

  const revokedCount = certificates.filter(
    (certificate) => certificate.status === "Revoked"
  ).length;

  // Search
  const filteredCertificates = certificates.filter((certificate) => {
    const query = search.toLowerCase();

    return (
      certificate.internName?.toLowerCase().includes(query) ||
      certificate.certificateId?.toLowerCase().includes(query) ||
      certificate.department?.toLowerCase().includes(query)
    );
  });

  // Reset issue form
  const resetForm = () => {
    setForm({
      internId: "",
      startDate: "",
      endDate: "",
      skillsSummary: "",
      authorizedSignatory: "",
    });
  };

  // Issue certificate
  const handleIssue = async (e) => {
    e.preventDefault();

    if (
      !form.internId ||
      !form.startDate ||
      !form.endDate ||
      !form.authorizedSignatory.trim()
    ) {
      alert("Please fill all required fields.");
      return;
    }

    if (new Date(form.endDate) <= new Date(form.startDate)) {
      alert("End date must be after start date.");
      return;
    }

    try {
      setSubmitting(true);

      await issueCertificate({
        internId: form.internId,
        startDate: form.startDate,
        endDate: form.endDate,
        skillsSummary: form.skillsSummary.trim(),
        authorizedSignatory: form.authorizedSignatory.trim(),
      });

      alert("Certificate issued successfully!");

      resetForm();
      setShowForm(false);

      await loadData();
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Failed to issue certificate."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Download PDF
  const handleDownload = async (certificate) => {
    try {
      setDownloadingId(certificate._id);

      const response = await downloadCertificate(certificate._id);

      const blob = new Blob([response.data], {
        type: "application/pdf",
      });

      const fileURL = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = fileURL;
      link.download = `${certificate.certificateId}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(fileURL);
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Failed to download certificate."
      );
    } finally {
      setDownloadingId(null);
    }
  };

  // Revoke certificate
  const handleRevoke = async (certificate) => {
    if (!certificate) return;

    const reason = revokeReason.trim();

    if (!reason) {
      alert("Please enter a revocation reason.");
      return;
    }

    try {
      setRevokingId(certificate._id);

      await revokeCertificate(certificate._id, { reason });

      alert("Certificate revoked successfully!");

      setRevokeReason("");
      setRevokingId(null);

      await loadData();
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Failed to revoke certificate."
      );

      setRevokingId(null);
    }
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen w-full bg-slate-50 px-3 py-5 sm:px-4 lg:px-5">
      <div className="w-full max-w-none space-y-6">

        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-violet-600">
              <Award size={18} />
              Document Management
            </div>

            <h1 className="mt-1 text-2xl font-bold text-slate-800 md:text-3xl">
              Certificates
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Issue, manage, revoke and download internship certificates.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={loadData}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <button
              onClick={() => setShowForm(true)}
              className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-violet-700"
            >
              <Plus size={17} />
              Issue Certificate
            </button>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard
            title="Total Certificates"
            value={certificates.length}
            icon={<Award size={20} />}
            color="violet"
          />

          <StatCard
            title="Issued / Valid"
            value={issuedCount}
            icon={<ShieldCheck size={20} />}
            color="emerald"
          />

          <StatCard
            title="Revoked"
            value={revokedCount}
            icon={<ShieldAlert size={20} />}
            color="rose"
          />
        </div>

        {/* Issue Certificate Form */}
        {showForm && (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="font-semibold text-slate-800">
                  Issue New Certificate
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Enter internship details for certificate generation.
                </p>
              </div>

              <button
                onClick={() => {
                  setShowForm(false);
                  resetForm();
                }}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleIssue} className="space-y-5 p-5">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                {/* Intern */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Select Intern *
                  </label>

                  <select
                    value={form.internId}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        internId: e.target.value,
                      })
                    }
                    required
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                  >
                    <option value="">Choose an intern</option>

                    {interns.map((intern) => (
                      <option key={intern._id} value={intern._id}>
                        {intern.fullName} — {intern.department || "No Department"}
                      </option>
                    ))}
                  </select>

                  <p className="mt-1 text-xs text-slate-400">
                    {interns.length} active interns available
                  </p>
                </div>

                {/* Start Date */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Internship Start Date *
                  </label>

                  <input
                    type="date"
                    value={form.startDate}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        startDate: e.target.value,
                      })
                    }
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                  />
                </div>

                {/* End Date */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Internship End Date *
                  </label>

                  <input
                    type="date"
                    value={form.endDate}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        endDate: e.target.value,
                      })
                    }
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                  />
                </div>

                {/* Authorized Signatory */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Authorized Signatory *
                  </label>

                  <input
                    type="text"
                    value={form.authorizedSignatory}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        authorizedSignatory: e.target.value,
                      })
                    }
                    required
                    placeholder="Enter authorized signatory name"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                  />
                </div>

                {/* Skills Summary */}
                <div className="md:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Project / Skills Summary
                  </label>

                  <textarea
                    value={form.skillsSummary}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        skillsSummary: e.target.value,
                      })
                    }
                    rows={3}
                    placeholder="Optional: React, Node.js, MongoDB, project work..."
                    className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                  />
                </div>
              </div>

              <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    resetForm();
                  }}
                  className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <Loader2 size={17} className="animate-spin" />
                  ) : (
                    <Award size={17} />
                  )}

                  {submitting ? "Issuing..." : "Issue Certificate"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Certificate Records */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold text-slate-800">
                Certificate Records
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                View and manage all generated certificates.
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search intern or certificate ID..."
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-4 text-sm outline-none focus:border-violet-500"
              />
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-60 items-center justify-center">
              <Loader2
                className="animate-spin text-violet-600"
                size={28}
              />
            </div>
          ) : filteredCertificates.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center px-4 text-center">
              <div className="mb-3 rounded-2xl bg-violet-50 p-4 text-violet-500">
                <Award size={28} />
              </div>

              <h3 className="font-semibold text-slate-700">
                No certificates found
              </h3>

              <p className="mt-1 text-sm text-slate-400">
                Certificates will appear here after issuance.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-slate-50">
                  <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <th className="px-5 py-4">Intern</th>
                    <th className="px-5 py-4">Certificate ID</th>
                    <th className="px-5 py-4">Department</th>
                    <th className="px-5 py-4">Internship Period</th>
                    <th className="px-5 py-4">Issue Date</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredCertificates.map((certificate) => (
                    <tr
                      key={certificate._id}
                      className="transition hover:bg-slate-50/70"
                    >
                      {/* Intern */}
                      <td className="px-5 py-4">
                        <div className="font-medium text-slate-800">
                          {certificate.internName}
                        </div>

                        <div className="mt-1 text-xs text-slate-400">
                          Internship Certificate
                        </div>
                      </td>

                      {/* Certificate ID */}
                      <td className="px-5 py-4">
                        <span className="rounded-md bg-slate-100 px-2 py-1 font-mono text-xs text-slate-600">
                          {certificate.certificateId}
                        </span>
                      </td>

                      {/* Department */}
                      <td className="px-5 py-4 text-sm text-slate-600">
                        {certificate.department || "—"}
                      </td>

                      {/* Internship Period */}
                      <td className="px-5 py-4 text-xs text-slate-600">
                        <div className="flex items-center gap-1.5">
                          <CalendarDays size={13} />
                          {formatDate(certificate.startDate)}
                        </div>

                        <div className="mt-1 pl-5">
                          to {formatDate(certificate.endDate)}
                        </div>
                      </td>

                      {/* Issue Date */}
                      <td className="px-5 py-4 text-sm text-slate-600">
                        {formatDate(certificate.issueDate)}
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4">
                        <StatusBadge status={certificate.status} />
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          {certificate.status === "Issued" && (
                            <>
                              <button
                                onClick={() => handleDownload(certificate)}
                                disabled={downloadingId === certificate._id}
                                title="Download PDF"
                                className="rounded-lg border border-slate-200 p-2 text-violet-600 hover:bg-violet-50 disabled:opacity-50"
                              >
                                {downloadingId === certificate._id ? (
                                  <Loader2
                                    size={16}
                                    className="animate-spin"
                                  />
                                ) : (
                                  <Download size={16} />
                                )}
                              </button>

                              <button
                                onClick={() => {
                                  setRevokingId(certificate._id);
                                  setRevokeReason("");
                                }}
                                title="Revoke Certificate"
                                className="rounded-lg border border-slate-200 p-2 text-rose-600 hover:bg-rose-50"
                              >
                                <Ban size={16} />
                              </button>
                            </>
                          )}

                          {certificate.status === "Revoked" && (
                            <span className="text-xs text-slate-400">
                              No actions
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Revoke Dialog */}
        {revokingId &&
          certificates.some(
            (certificate) =>
              certificate._id === revokingId &&
              certificate.status === "Issued"
          ) && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
              <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-slate-800">
                    Revoke Certificate
                  </h3>

                  <button
                    onClick={() => {
                      setRevokingId(null);
                      setRevokeReason("");
                    }}
                    className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                  >
                    <X size={18} />
                  </button>
                </div>

                <p className="mt-2 text-sm text-slate-500">
                  This action will invalidate the certificate's public verification.
                </p>

                <textarea
                  value={revokeReason}
                  onChange={(e) => setRevokeReason(e.target.value)}
                  rows={3}
                  placeholder="Enter reason for revocation..."
                  className="mt-4 w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-rose-400"
                />

                <div className="mt-4 flex justify-end gap-3">
                  <button
                    onClick={() => {
                      setRevokingId(null);
                      setRevokeReason("");
                    }}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>

                  <button
                    onClick={() =>
                      handleRevoke(
                        certificates.find(
                          (certificate) =>
                            certificate._id === revokingId
                        )
                      )
                    }
                    disabled={
                      !revokeReason.trim() ||
                      revokingId === null
                    }
                    className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700 disabled:opacity-50"
                  >
                    Confirm Revoke
                  </button>
                </div>
              </div>
            </div>
          )}
      </div>
    </div>
  );
}

// Statistics card
function StatCard({ title, value, icon, color }) {
  const colorClasses = {
    violet: "bg-violet-50 text-violet-600",
    emerald: "bg-emerald-50 text-emerald-600",
    rose: "bg-rose-50 text-rose-600",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">{title}</p>

          <h3 className="mt-2 text-2xl font-bold text-slate-800">
            {value}
          </h3>
        </div>

        <div className={`rounded-xl p-3 ${colorClasses[color]}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

// Certificate status badge
function StatusBadge({ status }) {
  const isIssued = status === "Issued";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
        isIssued
          ? "bg-emerald-50 text-emerald-700"
          : "bg-rose-50 text-rose-700"
      }`}
    >
      {isIssued ? (
        <ShieldCheck size={13} />
      ) : (
        <ShieldAlert size={13} />
      )}

      {status}
    </span>
  );
}