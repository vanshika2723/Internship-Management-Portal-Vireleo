
import { useEffect, useState } from "react";
import {
  FileText,
  Users,
  Search,
  Download,
  Plus,
  X,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  Clock,
  Ban,
  CalendarDays,
  ShieldCheck,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const getToken = () => localStorage.getItem("vimp_token");

const formatDate = (date) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function OfferLetters() {
  const [interns, setInterns] = useState([]);
  const [letters, setLetters] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [downloading, setDownloading] = useState("");

  const [search, setSearch] = useState("");
  const [selectedIntern, setSelectedIntern] = useState(null);

  const [form, setForm] = useState({
    internshipType: "Full Time",
    internshipDuration: "",
    expectedEndDate: "",
    terms: "",
    authorizedSignatory: "",
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const request = async (url, options = {}) => {
    const response = await fetch(`${API_URL}${url}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${getToken()}`,
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Something went wrong");
    }

    return data;
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [internData, trialData, letterData] = await Promise.all([
        request("/admin/interns"),
        request("/admin/trial-reviews"),
        request("/offer-letters"),
      ]);

      const activeInterns = internData.interns || [];
      const approvedTrials = trialData.trials || [];

      const approvedInternIds = new Set(
        approvedTrials
          .filter((trial) => trial.decision === "Approved")
          .map((trial) =>
            String(trial.internId?._id || trial.internId)
          )
      );

      setInterns(
        activeInterns.filter((intern) =>
          approvedInternIds.has(String(intern._id))
        )
      );

     setLetters(
  Array.isArray(letterData)
    ? letterData
    : letterData.offerLetters || letterData.letters || []
);
    } catch (err) {
      setError(err.message || "Failed to load offer letter data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const updateForm = (e) => {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  const openIssueForm = (intern) => {
    setSelectedIntern(intern);
    setForm({
      internshipType: "Full Time",
      internshipDuration: "",
      expectedEndDate: "",
      terms: "",
      authorizedSignatory: "",
    });
    setError("");
    setMessage("");
  };

  const closeIssueForm = () => {
    setSelectedIntern(null);
  };

  const issueOfferLetter = async (e) => {
    e.preventDefault();

    if (!selectedIntern) return;

    if (
      !form.internshipType ||
      !form.internshipDuration.trim() ||
      !form.terms.trim() ||
      !form.authorizedSignatory.trim()
    ) {
      setError("Please fill all required fields.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const payload = {
        internId: selectedIntern._id,
        internshipType: form.internshipType,
        internshipDuration: form.internshipDuration,
        terms: form.terms,
        authorizedSignatory: form.authorizedSignatory,
      };

      if (form.expectedEndDate) {
        payload.expectedEndDate = form.expectedEndDate;
      }

      const data = await request("/offer-letters/issue", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      setMessage(data.message || "Offer letter issued successfully.");
      setSelectedIntern(null);

      await fetchData();
    } catch (err) {
      setError(err.message || "Failed to issue offer letter");
    } finally {
      setSaving(false);
    }
  };

  const downloadLetter = async (letter) => {
    try {
      setDownloading(letter._id);
      setError("");

      const response = await fetch(
        `${API_URL}/offer-letters/download/${letter._id}`,
        {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        }
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Download failed");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = `VIRELEO_Offer_Letter_${letter.referenceNo || "Document"}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message || "Unable to download offer letter");
    } finally {
      setDownloading("");
    }
  };

  const revokeLetter = async (letter) => {
    const reason = window.prompt(
      "Enter the reason for revoking this offer letter:"
    );

    if (reason === null) return;

    if (!reason.trim()) {
      setError("Revocation reason is required.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to revoke this offer letter?"
    );

    if (!confirmed) return;

    try {
      setError("");

      const data = await request(
        `/offer-letters/${letter._id}/revoke`,
        {
          method: "PATCH",
          body: JSON.stringify({ reason: reason.trim() }),
        }
      );

      setMessage(data.message || "Offer letter revoked successfully.");
      await fetchData();
    } catch (err) {
      setError(err.message || "Failed to revoke offer letter");
    }
  };

  const filteredInterns = interns.filter((intern) => {
    const value = search.toLowerCase();

    return (
      (intern.fullName || "").toLowerCase().includes(value) ||
      (intern.email || "").toLowerCase().includes(value) ||
      (intern.department || "").toLowerCase().includes(value)
    );
  });

  const issuedCount = letters.filter(
    (letter) => letter.status === "Issued"
  ).length;

  const revokedCount = letters.filter(
    (letter) => letter.status === "Revoked"
  ).length;

  const alreadyIssued = (internId) =>
    letters.some(
      (letter) =>
        String(letter.internId?._id || letter.internId) ===
          String(internId) &&
        letter.status === "Issued"
    );

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-indigo-600">
            ADMIN WORKSPACE
          </p>

          <h1 className="mt-1 text-2xl font-bold text-slate-800">
            Offer Letters
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Issue, manage and download official VIRELEO internship offer letters.
          </p>
        </div>

        <button
          onClick={fetchData}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Refresh
        </button>
      </div>

      {/* Alerts */}
      {error && <Alert type="error" message={error} />}
      {message && <Alert type="success" message={message} />}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Eligible Interns"
          value={interns.length}
          icon={Users}
          color="indigo"
        />

        <StatCard
          title="Issued Letters"
          value={issuedCount}
          icon={CheckCircle2}
          color="emerald"
        />

        <StatCard
          title="Revoked Letters"
          value={revokedCount}
          icon={Ban}
          color="rose"
        />
      </div>

      {/* Eligible Interns */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-bold text-slate-800">
              Eligible Interns
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Only active interns with an approved trial are displayed.
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search intern..."
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <LoaderCircle className="h-7 w-7 animate-spin text-indigo-600" />
          </div>
        ) : filteredInterns.length === 0 ? (
          <div className="py-12 text-center">
            <ShieldCheck className="mx-auto h-10 w-10 text-slate-300" />

            <p className="mt-3 font-semibold text-slate-600">
              No eligible interns found
            </p>

            <p className="mt-1 text-sm text-slate-400">
              Interns will appear here after their trial is approved.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                  <th className="px-3 py-3">Intern</th>
                  <th className="px-3 py-3">Department</th>
                  <th className="px-3 py-3">Start Date</th>
                  <th className="px-3 py-3">Account</th>
                  <th className="px-3 py-3 text-right">Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredInterns.map((intern) => {
                  const hasLetter = alreadyIssued(intern._id);

                  return (
                    <tr
                      key={intern._id}
                      className="border-b border-slate-50 last:border-0 hover:bg-slate-50/70"
                    >
                      <td className="px-3 py-4">
                        <p className="font-semibold text-slate-800">
                          {intern.fullName}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {intern.email}
                        </p>
                      </td>

                      <td className="px-3 py-4 text-sm text-slate-600">
                        {intern.department || "Not specified"}
                      </td>

                      <td className="px-3 py-4 text-sm text-slate-600">
                        {formatDate(intern.startDate)}
                      </td>

                      <td className="px-3 py-4">
                        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                          Active
                        </span>
                      </td>

                      <td className="px-3 py-4 text-right">
                        <button
                          disabled={hasLetter}
                          onClick={() => openIssueForm(intern)}
                          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                        >
                          <Plus className="h-4 w-4" />
                          {hasLetter ? "Already Issued" : "Issue Letter"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Issued Letters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="mb-5">
          <h2 className="font-bold text-slate-800">
            Offer Letter Records
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            View, download or revoke previously issued letters.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-8">
            <LoaderCircle className="h-7 w-7 animate-spin text-indigo-600" />
          </div>
        ) : letters.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-500">
            No offer letters have been issued yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                  <th className="px-3 py-3">Intern</th>
                  <th className="px-3 py-3">Reference ID</th>
                  <th className="px-3 py-3">Issue Date</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3 text-right">Actions</th>
                </tr>
              </thead>

              <tbody>
                {letters.map((letter) => {
                  const person = letter.internId || {};

                  return (
                    <tr
                      key={letter._id}
                      className="border-b border-slate-50 last:border-0"
                    >
                      <td className="px-3 py-4">
                        <p className="font-semibold text-slate-800">
                          {letter.internName || person.fullName || "Intern"}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {person.email || ""}
                        </p>
                      </td>

                      <td className="px-3 py-4 text-sm text-slate-600">
                        {letter.referenceNo}
                      </td>

                      <td className="px-3 py-4 text-sm text-slate-600">
                        {formatDate(letter.issuedAt)}
                      </td>

                      <td className="px-3 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            letter.status === "Issued"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-rose-50 text-rose-700"
                          }`}
                        >
                          {letter.status}
                        </span>
                      </td>

                      <td className="px-3 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => downloadLetter(letter)}
                            disabled={
                              downloading === letter._id ||
                              letter.status === "Revoked"
                            }
                            title="Download PDF"
                            className="rounded-lg bg-indigo-50 p-2 text-indigo-700 hover:bg-indigo-100 disabled:opacity-40"
                          >
                            {downloading === letter._id ? (
                              <LoaderCircle className="h-4 w-4 animate-spin" />
                            ) : (
                              <Download className="h-4 w-4" />
                            )}
                          </button>

                          {letter.status === "Issued" && (
                            <button
                              onClick={() => revokeLetter(letter)}
                              title="Revoke offer letter"
                              className="rounded-lg bg-rose-50 p-2 text-rose-600 hover:bg-rose-100"
                            >
                              <Ban className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Issue Letter Form */}
      {selectedIntern && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4">
          <div className="my-auto w-full max-w-2xl rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <p className="text-xs font-semibold text-indigo-600">
                  VIRELEO ADMIN
                </p>
                <h2 className="mt-1 text-xl font-bold text-slate-800">
                  Issue Offer Letter
                </h2>
              </div>

              <button
                onClick={closeIssueForm}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={issueOfferLetter} className="space-y-4 p-5">
              <div className="rounded-xl bg-indigo-50 p-4">
                <p className="text-xs font-medium text-indigo-600">
                  SELECTED INTERN
                </p>
                <p className="mt-1 font-bold text-slate-800">
                  {selectedIntern.fullName}
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  {selectedIntern.email}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {selectedIntern.department || "Department not specified"}
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Internship Type *
                </label>

                <select
                  name="internshipType"
                  value={form.internshipType}
                  onChange={updateForm}
                  required
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-indigo-400"
                >
                  <option value="Full Time">Full Time</option>
                  <option value="Part Time">Part Time</option>
                  <option value="Remote">Remote</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="On-site">On-site</option>
                </select>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Internship Duration *
                  </label>

                  <input
                    name="internshipDuration"
                    value={form.internshipDuration}
                    onChange={updateForm}
                    required
                    placeholder="e.g. 3 Months"
                    className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-indigo-400"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Expected End Date
                  </label>

                  <input
                    type="date"
                    name="expectedEndDate"
                    value={form.expectedEndDate}
                    onChange={updateForm}
                    min={
                      selectedIntern.startDate
                        ? new Date(selectedIntern.startDate)
                            .toISOString()
                            .slice(0, 10)
                        : undefined
                    }
                    className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-indigo-400"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Terms and Conditions *
                </label>

                <textarea
                  name="terms"
                  value={form.terms}
                  onChange={updateForm}
                  required
                  rows={4}
                  placeholder="Enter internship terms, responsibilities and conditions..."
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-indigo-400"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Authorized Signatory *
                </label>

                <input
                  name="authorizedSignatory"
                  value={form.authorizedSignatory}
                  onChange={updateForm}
                  required
                  placeholder="Enter authorized signatory name/designation"
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-indigo-400"
                />
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeIssueForm}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {saving ? (
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                  ) : (
                    <FileText className="h-4 w-4" />
                  )}
                  Issue Official Offer Letter
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ title, value, icon: Icon, color }) {
  const colors = {
    indigo: "bg-indigo-50 text-indigo-600",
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

        <div className={`rounded-xl p-3 ${colors[color]}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}

function Alert({ type, message }) {
  const isError = type === "error";

  return (
    <div
      className={`flex items-start gap-2 rounded-xl border p-3 text-sm ${
        isError
          ? "border-rose-100 bg-rose-50 text-rose-700"
          : "border-emerald-100 bg-emerald-50 text-emerald-700"
      }`}
    >
      {isError ? (
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      ) : (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
      )}
      <span>{message}</span>
    </div>
  );
}
