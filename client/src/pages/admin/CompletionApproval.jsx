import { useEffect, useState } from "react";
import {
  Award,
  CheckCircle2,
  Clock,
  Search,
  UserRound,
  CalendarDays,
  ShieldCheck,
  LoaderCircle,
  AlertCircle,
  X,
  ClipboardCheck,
} from "lucide-react";

import {
  getActiveInterns,
  approveInternshipCompletion,
} from "../../services/certificateAPI";

export default function CompletionApproval() {
  const [interns, setInterns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedIntern, setSelectedIntern] = useState(null);

  const [completionDate, setCompletionDate] = useState("");
  const [remarks, setRemarks] = useState("");

  const [confirmApproval, setConfirmApproval] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Today's date
  const today = new Date().toISOString().split("T")[0];

  // Load interns
  const fetchInterns = async () => {
    try {
      setLoading(true);

      const res = await getActiveInterns();

      setInterns(res.data.interns || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load interns."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInterns();
  }, []);

  // Format date
  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Search filter
  const filteredInterns = interns.filter((intern) => {
    const query = search.toLowerCase();

    return (
      intern.fullName?.toLowerCase().includes(query) ||
      intern.department?.toLowerCase().includes(query) ||
      intern.email?.toLowerCase().includes(query)
    );
  });

  // Select intern
  const handleSelectIntern = (intern) => {
    setSelectedIntern(intern);
    setCompletionDate("");
    setRemarks("");
    setConfirmApproval(false);
    setMessage("");
    setError("");
  };

  // Reset selection
  const handleClose = () => {
    setSelectedIntern(null);
    setCompletionDate("");
    setRemarks("");
    setConfirmApproval(false);
    setMessage("");
    setError("");
  };

  // First-stage review
  const handleReview = () => {
    setError("");
    setMessage("");

    if (!selectedIntern) {
      setError("Please select an intern.");
      return;
    }

    if (!completionDate) {
      setError("Please select the internship completion date.");
      return;
    }

    if (
      selectedIntern.startDate &&
      completionDate < selectedIntern.startDate.split("T")[0]
    ) {
      setError("Completion date cannot be before the internship start date.");
      return;
    }

    if (completionDate > today) {
      setError("Completion date cannot be in the future.");
      return;
    }

    setConfirmApproval(true);
  };

  // Final approval
  const handleApprove = async () => {
    if (!selectedIntern || !completionDate) return;

    try {
      setSubmitting(true);
      setError("");
      setMessage("");

      const res = await approveInternshipCompletion(
        selectedIntern._id,
        {
          completionDate,
          completionRemarks: remarks.trim(),
        }
      );

      setMessage(
        res.data.message || "Internship completion approved successfully!"
      );

      // Update local intern list
      setInterns((prev) =>
        prev.map((intern) =>
          intern._id === selectedIntern._id
            ? {
                ...intern,
                internshipStatus: "Completed",
                completionDate,
                completionApproved: true,
                completionApprovedAt: new Date().toISOString(),
                completionRemarks: remarks.trim(),
              }
            : intern
        )
      );

      setSelectedIntern(null);
      setCompletionDate("");
      setRemarks("");
      setConfirmApproval(false);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to approve internship completion."
      );
      setConfirmApproval(false);
    } finally {
      setSubmitting(false);
    }
  };

  const approvedCount = interns.filter(
    (intern) => intern.completionApproved
  ).length;

  const pendingCount = interns.filter(
    (intern) => !intern.completionApproved
  ).length;

  return (
    <div className="min-h-screen w-full bg-slate-50 px-3 py-5 sm:px-4 lg:px-5">
      <div className="w-full max-w-none space-y-6">

        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-violet-600">
              <ShieldCheck size={17} />
              Admin Control
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Internship Completion
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Review internship completion and grant final approval.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-violet-100 bg-white px-4 py-3 shadow-sm">
            <Award className="text-violet-600" size={20} />
            <span className="text-sm font-medium text-slate-700">
              Certificate Eligibility Control
            </span>
          </div>
        </div>

        {/* Messages */}
        {message && (
          <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
            <CheckCircle2 size={19} />
            {message}
            <button
              onClick={() => setMessage("")}
              className="ml-auto"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {error && !selectedIntern && (
          <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} />
            {error}
            <button
              onClick={() => setError("")}
              className="ml-auto"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Active Interns</p>
              <div className="rounded-xl bg-blue-50 p-2 text-blue-600">
                <UserRound size={19} />
              </div>
            </div>
            <h2 className="mt-3 text-3xl font-bold text-slate-900">
              {interns.length}
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Total active internship accounts
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Awaiting Approval</p>
              <div className="rounded-xl bg-amber-50 p-2 text-amber-600">
                <Clock size={19} />
              </div>
            </div>
            <h2 className="mt-3 text-3xl font-bold text-slate-900">
              {pendingCount}
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Completion not approved yet
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Approved Completions</p>
              <div className="rounded-xl bg-emerald-50 p-2 text-emerald-600">
                <CheckCircle2 size={19} />
              </div>
            </div>
            <h2 className="mt-3 text-3xl font-bold text-slate-900">
              {approvedCount}
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Final Admin approval completed
            </p>
          </div>
        </div>

        {/* Intern list */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          {/* Table header */}
          <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold text-slate-900">
                Intern Completion Records
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Select an intern to review and approve their completion.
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
                placeholder="Search interns..."
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
              />
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Intern
                  </th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Department
                  </th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Start Date
                  </th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Completion Status
                  </th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan="5" className="py-16 text-center">
                      <LoaderCircle
                        className="mx-auto animate-spin text-violet-600"
                        size={25}
                      />
                      <p className="mt-3 text-sm text-slate-500">
                        Loading interns...
                      </p>
                    </td>
                  </tr>
                ) : filteredInterns.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-16 text-center">
                      <UserRound
                        className="mx-auto text-slate-300"
                        size={32}
                      />
                      <p className="mt-3 font-medium text-slate-600">
                        No interns found
                      </p>
                      <p className="mt-1 text-sm text-slate-400">
                        Try changing your search.
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredInterns.map((intern) => (
                    <tr
                      key={intern._id}
                      className="transition hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-4">
                        <div className="font-medium text-slate-800">
                          {intern.fullName}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-400">
                          {intern.email}
                        </div>
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        {intern.department || "Not assigned"}
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        {formatDate(intern.startDate)}
                      </td>

                      <td className="px-5 py-4">
                        {intern.completionApproved ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                            <CheckCircle2 size={14} />
                            Approved
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
                            <Clock size={14} />
                            Pending
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        {intern.completionApproved ? (
                          <button
                            onClick={() => handleSelectIntern(intern)}
                            className="text-sm font-medium text-slate-500 hover:text-violet-600"
                          >
                            View Details
                          </button>
                        ) : (
                          <button
                            onClick={() => handleSelectIntern(intern)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-violet-700"
                          >
                            <ClipboardCheck size={15} />
                            Review
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Review Modal */}
      {selectedIntern && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl">

            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Completion Review
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Review intern details before final approval.
                </p>
              </div>

              <button
                onClick={handleClose}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-5">

              {/* Intern Info */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                    <UserRound size={22} />
                  </div>

                  <div>
                    <h3 className="font-semibold text-slate-900">
                      {selectedIntern.fullName}
                    </h3>
                    <p className="text-sm text-slate-500">
                      {selectedIntern.department || "Department not assigned"}
                    </p>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-lg bg-white p-3">
                    <p className="text-xs text-slate-400">Internship Start</p>
                    <p className="mt-1 text-sm font-medium text-slate-700">
                      {formatDate(selectedIntern.startDate)}
                    </p>
                  </div>

                  <div className="rounded-lg bg-white p-3">
                    <p className="text-xs text-slate-400">Account Status</p>
                    <p className="mt-1 text-sm font-medium text-emerald-700">
                      {selectedIntern.accountStatus}
                    </p>
                  </div>
                </div>
              </div>

              {/* Already Approved View */}
              {selectedIntern.completionApproved ? (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                  <div className="flex items-center gap-2 font-semibold text-emerald-700">
                    <CheckCircle2 size={18} />
                    Completion Approved
                  </div>

                  <p className="mt-3 text-sm text-slate-600">
                    Completion Date:{" "}
                    <strong>
                      {formatDate(selectedIntern.completionDate)}
                    </strong>
                  </p>

                  <p className="mt-2 text-sm text-slate-600">
                    Approved At:{" "}
                    <strong>
                      {formatDate(selectedIntern.completionApprovedAt)}
                    </strong>
                  </p>

                  {selectedIntern.completionRemarks && (
                    <p className="mt-3 text-sm text-slate-600">
                      Remarks: {selectedIntern.completionRemarks}
                    </p>
                  )}
                </div>
              ) : (
                <>
                  {/* Completion Date */}
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      <CalendarDays
                        size={15}
                        className="mr-1 inline"
                      />
                      Internship Completion Date *
                    </label>

                    <input
                      type="date"
                      value={completionDate}
                      onChange={(e) => {
                        setCompletionDate(e.target.value);
                        setConfirmApproval(false);
                        setError("");
                      }}
                      min={
                        selectedIntern.startDate
                          ? selectedIntern.startDate.split("T")[0]
                          : undefined
                      }
                      max={today}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
                    />
                  </div>

                  {/* Remarks */}
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Admin Remarks
                    </label>

                    <textarea
                      rows={3}
                      value={remarks}
                      onChange={(e) => {
                        setRemarks(e.target.value);
                        setConfirmApproval(false);
                      }}
                      placeholder="Add completion feedback or remarks (optional)..."
                      className="w-full resize-none rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
                    />
                  </div>

                  {/* Error */}
                  {error && (
                    <div className="flex gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                      <AlertCircle size={17} className="shrink-0" />
                      {error}
                    </div>
                  )}

                  {/* Confirmation */}
                  {confirmApproval && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                      <p className="font-semibold text-amber-800">
                        Confirm Final Approval
                      </p>
                      <p className="mt-1 text-sm text-amber-700">
                        You are marking this internship as completed. This action
                        will make the intern eligible for certificate issuance.
                      </p>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex justify-end gap-3 border-t border-slate-100 p-5">
              <button
                onClick={handleClose}
                disabled={submitting}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
              >
                Close
              </button>

              {!selectedIntern.completionApproved && (
                confirmApproval ? (
                  <button
                    onClick={handleApprove}
                    disabled={submitting}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <LoaderCircle size={17} className="animate-spin" />
                        Approving...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 size={17} />
                        Confirm Approval
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    onClick={handleReview}
                    className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-700"
                  >
                    <ClipboardCheck size={17} />
                    Review Approval
                  </button>
                )
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}