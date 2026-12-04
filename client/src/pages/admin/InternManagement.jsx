
import { useEffect, useState } from "react";
import {
  Users,
  Search,
  Mail,
  CalendarDays,
  RefreshCw,
  AlertCircle,
  LoaderCircle,
  Save,
  CheckCircle,
  UserCheck,
  UserX,
  Clock3,
  Power,
  ShieldAlert,
  ShieldCheck,
  Download,
  FileSpreadsheet,
  FileText,
} from "lucide-react";

import * as XLSX from "xlsx";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const getHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem("vimp_token")}`,
});

export default function InternManagement() {
  const [interns, setInterns] = useState([]);
  const [pendingInterns, setPendingInterns] = useState([]);

  const [departments, setDepartments] = useState([]);
  const [batches, setBatches] = useState([]);

  const [loading, setLoading] = useState(true);
  const [departmentsLoading, setDepartmentsLoading] = useState(true);
  const [batchesLoading, setBatchesLoading] = useState(true);

  const [error, setError] = useState("");
  const [departmentError, setDepartmentError] = useState("");
  const [batchError, setBatchError] = useState("");

  const [search, setSearch] = useState("");
  const [savingId, setSavingId] = useState(null);
  const [actionId, setActionId] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");

  const [editedDetails, setEditedDetails] = useState({});

  // Format date for date input
  const formatDateForInput = (date) => {
    if (!date) return "";

    const d = new Date(date);
    if (Number.isNaN(d.getTime())) return "";

    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  // Fetch interns
  const fetchInterns = async () => {
    setLoading(true);
    setError("");

    try {
      const [activeResponse, pendingResponse] = await Promise.all([
        fetch(`${API_URL}/admin/interns`, {
          headers: getHeaders(),
        }),
        fetch(`${API_URL}/admin/pending-interns`, {
          headers: getHeaders(),
        }),
      ]);

      const activeData = await activeResponse.json();
      const pendingData = await pendingResponse.json();

      if (!activeResponse.ok) {
        throw new Error(
          activeData.message || "Failed to fetch interns."
        );
      }

      if (!pendingResponse.ok) {
        throw new Error(
          pendingData.message || "Failed to fetch pending interns."
        );
      }

      setInterns(activeData.interns || []);
      setPendingInterns(pendingData.interns || []);
      setEditedDetails({});
    } catch (err) {
      setError(err.message || "Unable to load interns.");
    } finally {
      setLoading(false);
    }
  };

  // Fetch active departments
  const fetchDepartments = async () => {
    setDepartmentsLoading(true);
    setDepartmentError("");

    try {
      const response = await fetch(`${API_URL}/departments`, {
        headers: getHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch departments.");
      }

      const activeDepartments = (data.departments || []).filter(
        (department) => department.isActive === true
      );

      setDepartments(activeDepartments);
    } catch (err) {
      setDepartmentError(
        err.message || "Unable to load departments."
      );
    } finally {
      setDepartmentsLoading(false);
    }
  };

  // Fetch active batches
  const fetchBatches = async () => {
    setBatchesLoading(true);
    setBatchError("");

    try {
      const response = await fetch(`${API_URL}/batches`, {
        headers: getHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch batches.");
      }

      const activeBatches = (data.batches || []).filter(
        (batch) => batch.status === "Active"
      );

      setBatches(activeBatches);
    } catch (err) {
      setBatchError(err.message || "Unable to load batches.");
    } finally {
      setBatchesLoading(false);
    }
  };

  useEffect(() => {
    fetchInterns();
    fetchDepartments();
    fetchBatches();
  }, []);

  // Search
  const matchesSearch = (intern) => {
    const query = search.toLowerCase();

    return (
      intern.fullName?.toLowerCase().includes(query) ||
      intern.email?.toLowerCase().includes(query)
    );
  };

  const filteredInterns = interns.filter(matchesSearch);
  const filteredPendingInterns = pendingInterns.filter(matchesSearch);

  // Get current or edited details
  const getInternDetails = (intern) => ({
    department:
      editedDetails[intern._id]?.department ??
      intern.department ??
      "",

    batch:
      editedDetails[intern._id]?.batch ??
      intern.batch ??
      "",

    startDate:
      editedDetails[intern._id]?.startDate ??
      formatDateForInput(intern.startDate),

    expectedEndDate:
      editedDetails[intern._id]?.expectedEndDate ??
      formatDateForInput(intern.expectedEndDate),
  });

  // Handle details input changes
  const handleDetailsChange = (intern, field, value) => {
    setEditedDetails((prev) => ({
      ...prev,
      [intern._id]: {
        department:
          prev[intern._id]?.department ??
          intern.department ??
          "",

        batch:
          prev[intern._id]?.batch ??
          intern.batch ??
          "",

        startDate:
          prev[intern._id]?.startDate ??
          formatDateForInput(intern.startDate),

        expectedEndDate:
          prev[intern._id]?.expectedEndDate ??
          formatDateForInput(intern.expectedEndDate),

        [field]: value,
      },
    }));
  };

  // Validate selected department and batch
  const validateMasterSelections = (intern, details) => {
    const isActiveDepartment = departments.some(
      (department) => department.name === details.department
    );

    const isPreviouslyAssignedDepartment =
      intern.department === details.department;

    if (
      !isActiveDepartment &&
      !isPreviouslyAssignedDepartment
    ) {
      throw new Error(
        "Please select an active department from Department Management."
      );
    }

    const isActiveBatch = batches.some(
      (batch) => batch.name === details.batch
    );

    const isPreviouslyAssignedBatch =
      intern.batch === details.batch;

    if (!isActiveBatch && !isPreviouslyAssignedBatch) {
      throw new Error(
        "Please select an active batch from Batch Management."
      );
    }
  };

  // Save all intern details through combined endpoint
  const saveInternDetails = async (intern) => {
    const details = getInternDetails(intern);

    if (
      !details.department.trim() ||
      !details.batch.trim() ||
      !details.startDate ||
      !details.expectedEndDate
    ) {
      throw new Error(
        "Department, Batch, Start Date and End Date are required."
      );
    }

    if (details.expectedEndDate <= details.startDate) {
      throw new Error("End Date must be after Start Date.");
    }

    if (departmentsLoading || batchesLoading) {
      throw new Error(
        "Please wait until departments and batches finish loading."
      );
    }

    if (departmentError || batchError) {
      throw new Error(
        "Unable to verify departments or batches. Please refresh and try again."
      );
    }

    validateMasterSelections(intern, details);

    const response = await fetch(
      `${API_URL}/admin/update-intern-details/${intern._id}`,
      {
        method: "PATCH",
        headers: {
          ...getHeaders(),
          "Content-Type": "application/json",
        },
        body: JSON.stringify(details),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Failed to update intern details."
      );
    }

    setInterns((prev) =>
      prev.map((item) =>
        item._id === intern._id
          ? { ...item, ...data.intern }
          : item
      )
    );

    setPendingInterns((prev) =>
      prev.map((item) =>
        item._id === intern._id
          ? { ...item, ...data.intern }
          : item
      )
    );

    setEditedDetails((prev) => {
      const updated = { ...prev };
      delete updated[intern._id];
      return updated;
    });

    return data;
  };

  // Save existing intern details
  const handleSaveDetails = async (intern) => {
    setSavingId(intern._id);
    setError("");
    setSuccessMessage("");

    try {
      const data = await saveInternDetails(intern);

      setSuccessMessage(
        `Intern details updated successfully. Duration: ${
          data.intern.internshipDuration || "Updated"
        }`
      );
    } catch (err) {
      setError(err.message || "Unable to update intern details.");
    } finally {
      setSavingId(null);
    }
  };

  // Export data
  const getExportData = () => {
    const allInterns = [
      ...filteredInterns.map((intern) => ({
        ...intern,
        registrationStatus: "Approved",
      })),
      ...filteredPendingInterns.map((intern) => ({
        ...intern,
        registrationStatus: "Pending",
      })),
    ];

    return allInterns.map((intern) => ({
      Name: intern.fullName || "N/A",
      Email: intern.email || "N/A",
      Department: intern.department || "N/A",
      Batch: intern.batch || "N/A",
      "Account Status": intern.accountStatus || "N/A",
      "Registration Status": intern.registrationStatus,
      "Start Date": formatDateForInput(intern.startDate) || "N/A",
      "Expected End Date":
        formatDateForInput(intern.expectedEndDate) || "N/A",
      Duration: intern.internshipDuration || "N/A",
      "Registration Date": intern.createdAt
        ? new Date(intern.createdAt).toLocaleDateString()
        : "N/A",
    }));
  };

  const checkExportData = () => {
    const data = getExportData();

    if (!data.length) {
      setError("No intern data available to export.");
      return null;
    }

    setError("");
    setSuccessMessage("");

    return data;
  };

  // CSV export
  const downloadCSV = () => {
    const data = checkExportData();
    if (!data) return;

    const headers = Object.keys(data[0]);

    const csvContent = [
      headers.join(","),
      ...data.map((row) =>
        headers
          .map((header) =>
            `"${String(row[header]).replace(/"/g, '""')}"`
          )
          .join(",")
      ),
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "VIMP_Intern_Report.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);

    setSuccessMessage("CSV report downloaded successfully.");
  };

  // Excel export
  const downloadExcel = () => {
    const data = checkExportData();
    if (!data) return;

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      "Intern Reports"
    );

    XLSX.writeFile(workbook, "VIMP_Intern_Report.xlsx");

    setSuccessMessage("Excel report downloaded successfully.");
  };

  // PDF export
  const downloadPDF = () => {
    const data = checkExportData();
    if (!data) return;

    const doc = new jsPDF({
      orientation: "landscape",
    });

    doc.setFontSize(18);
    doc.text("VIRELEO - Intern Management Report", 14, 15);

    doc.setFontSize(10);
    doc.text(
      `Generated: ${new Date().toLocaleDateString()}`,
      14,
      22
    );

    autoTable(doc, {
      startY: 30,
      head: [Object.keys(data[0])],
      body: data.map((row) => Object.values(row)),
      styles: {
        fontSize: 8,
        cellPadding: 3,
      },
      headStyles: {
        fillColor: [109, 40, 217],
      },
      alternateRowStyles: {
        fillColor: [245, 243, 255],
      },
      margin: {
        left: 14,
        right: 14,
      },
    });

    doc.save("VIMP_Intern_Report.pdf");

    setSuccessMessage("PDF report downloaded successfully.");
  };

  // Approve or reject registration
  const handleRegistrationAction = async (internId, action) => {
    const isApprove = action === "approve";

    const intern = pendingInterns.find(
      (item) => item._id === internId
    );

    if (!intern) {
      setError("Intern not found.");
      return;
    }

    const confirmed = window.confirm(
      isApprove
        ? "Save assigned details and approve this intern?"
        : "Are you sure you want to reject this registration?"
    );

    if (!confirmed) return;

    setActionId(internId);
    setError("");
    setSuccessMessage("");

    try {
      const token = localStorage.getItem("vimp_token");

      // Save assigned details before approval
      if (isApprove) {
        await saveInternDetails(intern);
      }

      const response = await fetch(
        `${API_URL}/admin/${action}-intern/${internId}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || `Failed to ${action} intern.`
        );
      }

      setSuccessMessage(
        isApprove
          ? "Intern details saved and registration approved successfully."
          : "Intern registration rejected successfully."
      );

      await fetchInterns();
    } catch (err) {
      setError(
        err.message || "Unable to process registration."
      );
    } finally {
      setActionId(null);
    }
  };

  // Activate or deactivate account
  const handleAccountStatus = async (intern) => {
    let action;

    if (intern.accountStatus === "Active") {
      action = "deactivate";
    } else if (intern.accountStatus === "Deactivated") {
      action = "activate";
    } else {
      setError(
        "This account cannot be activated or deactivated using this action."
      );
      return;
    }

    const confirmed = window.confirm(
      action === "deactivate"
        ? `Are you sure you want to deactivate ${intern.fullName}'s account?`
        : `Are you sure you want to activate ${intern.fullName}'s account?`
    );

    if (!confirmed) return;

    setActionId(intern._id);
    setError("");
    setSuccessMessage("");

    try {
      const response = await fetch(
        `${API_URL}/admin/${action}-intern/${intern._id}`,
        {
          method: "PATCH",
          headers: getHeaders(),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || `Failed to ${action} account.`
        );
      }

      setSuccessMessage(
        `${intern.fullName}'s account ${
          action === "activate" ? "activated" : "deactivated"
        } successfully.`
      );

      await fetchInterns();
    } catch (err) {
      setError(err.message || `Unable to ${action} account.`);
    } finally {
      setActionId(null);
    }
  };

  // Suspend or unsuspend account
  const handleSuspension = async (intern) => {
    const isSuspended = intern.accountStatus === "Suspended";

    if (!isSuspended && intern.accountStatus !== "Active") {
      setError("Only active interns can be suspended.");
      return;
    }

    const action = isSuspended ? "unsuspend" : "suspend";

    const confirmed = window.confirm(
      isSuspended
        ? `Are you sure you want to unsuspend ${intern.fullName}'s account?`
        : `Are you sure you want to suspend ${intern.fullName}'s account?`
    );

    if (!confirmed) return;

    setActionId(intern._id);
    setError("");
    setSuccessMessage("");

    try {
      const response = await fetch(
        `${API_URL}/admin/${action}-intern/${intern._id}`,
        {
          method: "PATCH",
          headers: getHeaders(),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || `Failed to ${action} intern.`
        );
      }

      setSuccessMessage(
        `${intern.fullName}'s account ${
          isSuspended ? "unsuspended" : "suspended"
        } successfully.`
      );

      await fetchInterns();
    } catch (err) {
      setError(err.message || `Unable to ${action} account.`);
    } finally {
      setActionId(null);
    }
  };

  // Statistics
  const activeCount = interns.filter(
    (intern) => intern.accountStatus === "Active"
  ).length;

  const deactivatedCount = interns.filter(
    (intern) => intern.accountStatus === "Deactivated"
  ).length;

  const suspendedCount = interns.filter(
    (intern) => intern.accountStatus === "Suspended"
  ).length;

  // Initials
  const getInitials = (name = "") =>
    name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  // Intern information
  const InternInfo = ({ intern }) => (
    <div className="flex items-center gap-4">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-violet-100 font-semibold text-violet-700">
        {getInitials(intern.fullName)}
      </div>

      <div>
        <h3 className="font-semibold text-slate-800">
          {intern.fullName || "Unnamed Intern"}
        </h3>

        <div className="mt-1 flex items-center gap-2 text-sm text-slate-500">
          <Mail size={14} />
          {intern.email || "No email available"}
        </div>
      </div>
    </div>
  );

  // Status badge
  const StatusBadge = ({ status }) => {
    const styles = {
      Active: "bg-emerald-50 text-emerald-700",
      Deactivated: "bg-red-50 text-red-700",
      Suspended: "bg-amber-50 text-amber-700",
    };

    return (
      <span
        className={`rounded-full px-3 py-1 text-xs font-medium ${
          styles[status] || "bg-slate-100 text-slate-600"
        }`}
      >
        {status || "Unknown"}
      </span>
    );
  };

  // Reusable internship detail fields
  const InternshipFields = ({ intern, disabled = false }) => {
    const details = getInternDetails(intern);

    const hasOldDepartment =
      details.department &&
      !departments.some(
        (department) => department.name === details.department
      );

    const hasOldBatch =
      details.batch &&
      !batches.some(
        (batch) => batch.name === details.batch
      );

    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

        {/* Department dropdown */}
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Department *
          </label>

          <select
            value={details.department}
            onChange={(e) =>
              handleDetailsChange(
                intern,
                "department",
                e.target.value
              )
            }
            disabled={
              disabled ||
              departmentsLoading ||
              Boolean(departmentError)
            }
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 disabled:cursor-not-allowed disabled:bg-slate-100"
          >
            <option value="">
              {departmentsLoading
                ? "Loading departments..."
                : departmentError
                  ? "Unable to load departments"
                  : departments.length === 0
                    ? "No active departments available"
                    : "Select Department"}
            </option>

            {hasOldDepartment && (
              <option value={details.department}>
                {details.department} (Previously Assigned)
              </option>
            )}

            {departments.map((department) => (
              <option
                key={department._id}
                value={department.name}
              >
                {department.name}
              </option>
            ))}
          </select>

          {departmentError && (
            <p className="mt-1 text-xs text-red-600">
              {departmentError}
            </p>
          )}

          {!departmentError &&
            !departmentsLoading &&
            departments.length === 0 && (
              <p className="mt-1 text-xs text-amber-600">
                Create and activate a department in Department Management first.
              </p>
            )}
        </div>

        {/* Batch dropdown */}
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Batch *
          </label>

          <select
            value={details.batch}
            onChange={(e) =>
              handleDetailsChange(
                intern,
                "batch",
                e.target.value
              )
            }
            disabled={
              disabled ||
              batchesLoading ||
              Boolean(batchError)
            }
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 disabled:cursor-not-allowed disabled:bg-slate-100"
          >
            <option value="">
              {batchesLoading
                ? "Loading batches..."
                : batchError
                  ? "Unable to load batches"
                  : batches.length === 0
                    ? "No active batches available"
                    : "Select Batch"}
            </option>

            {hasOldBatch && (
              <option value={details.batch}>
                {details.batch} (Previously Assigned)
              </option>
            )}

            {batches.map((batch) => (
              <option key={batch._id} value={batch.name}>
                {batch.name}
              </option>
            ))}
          </select>

          {batchError && (
            <p className="mt-1 text-xs text-red-600">
              {batchError}
            </p>
          )}

          {!batchError &&
            !batchesLoading &&
            batches.length === 0 && (
              <p className="mt-1 text-xs text-amber-600">
                Create and activate a batch in Batch Management first.
              </p>
            )}
        </div>

        {/* Start date */}
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Internship Start Date *
          </label>

          <input
            type="date"
            value={details.startDate}
            onChange={(e) =>
              handleDetailsChange(
                intern,
                "startDate",
                e.target.value
              )
            }
            disabled={disabled}
            className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 disabled:cursor-not-allowed disabled:bg-slate-100"
          />
        </div>

        {/* End date */}
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Expected End Date *
          </label>

          <input
            type="date"
            min={details.startDate || undefined}
            value={details.expectedEndDate}
            onChange={(e) =>
              handleDetailsChange(
                intern,
                "expectedEndDate",
                e.target.value
              )
            }
            disabled={disabled}
            className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 disabled:cursor-not-allowed disabled:bg-slate-100"
          />
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Intern Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Review registrations and manage intern accounts.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={downloadCSV}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            <Download size={16} />
            CSV
          </button>

          <button
            onClick={downloadExcel}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-green-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-green-800 disabled:opacity-50"
          >
            <FileSpreadsheet size={16} />
            Excel
          </button>

          <button
            onClick={downloadPDF}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
          >
            <FileText size={16} />
            PDF
          </button>

          <button
            onClick={() => {
              fetchInterns();
              fetchDepartments();
              fetchBatches();
            }}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {successMessage && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <CheckCircle size={18} />
          {successMessage}
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Total Interns</p>
          <h2 className="mt-2 text-3xl font-bold text-slate-800">
            {interns.length + pendingInterns.length}
          </h2>
          <Users className="mt-2 text-violet-600" size={22} />
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Active Interns</p>
          <h2 className="mt-2 text-3xl font-bold text-emerald-600">
            {activeCount}
          </h2>
          <UserCheck className="mt-2 text-emerald-600" size={22} />
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Deactivated Interns</p>
          <h2 className="mt-2 text-3xl font-bold text-red-600">
            {deactivatedCount}
          </h2>
          <UserX className="mt-2 text-red-600" size={22} />
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Suspended Interns</p>
          <h2 className="mt-2 text-3xl font-bold text-amber-600">
            {suspendedCount}
          </h2>
          <ShieldAlert className="mt-2 text-amber-600" size={22} />
        </div>
      </div>

      {/* Search */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="relative">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            placeholder="Search interns by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
          />
        </div>
      </div>

      {/* Pending Registrations */}
      <div className="overflow-hidden rounded-2xl border border-amber-200 bg-white">
        <div className="flex items-center justify-between border-b border-amber-100 bg-amber-50/60 px-5 py-4">
          <div>
            <h2 className="flex items-center gap-2 font-semibold text-slate-800">
              <Clock3 size={18} className="text-amber-600" />
              Pending Registrations
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {filteredPendingInterns.length} registration(s) waiting for approval
            </p>
          </div>

          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
            {pendingInterns.length} Pending
          </span>
        </div>

        {loading ? (
          <div className="flex justify-center py-10">
            <LoaderCircle
              className="animate-spin text-violet-500"
              size={26}
            />
          </div>
        ) : filteredPendingInterns.length === 0 ? (
          <div className="py-12 text-center">
            <CheckCircle
              className="mx-auto text-emerald-400"
              size={34}
            />
            <p className="mt-3 font-medium text-slate-600">
              No pending registrations
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredPendingInterns.map((intern) => {
              const details = getInternDetails(intern);
              const isProcessing = actionId === intern._id;

              return (
                <div
                  key={intern._id}
                  className="space-y-4 px-5 py-5"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <InternInfo intern={intern} />

                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <CalendarDays size={14} />
                      Registered{" "}
                      {intern.createdAt
                        ? new Date(intern.createdAt).toLocaleDateString()
                        : "N/A"}

                      <span className="rounded-full bg-amber-50 px-2.5 py-1 font-medium text-amber-700">
                        Pending Approval
                      </span>
                    </div>
                  </div>

                  <div className="space-y-3 rounded-xl border border-amber-100 bg-amber-50/30 p-4">
                    <h3 className="text-sm font-semibold text-slate-700">
                      Assign Internship Details
                    </h3>

                    <InternshipFields intern={intern} />

                    <p className="text-xs text-slate-500">
                      Select an active Department and Batch, then assign
                      Start Date and End Date before approval.
                    </p>

                    {details.startDate &&
                      details.expectedEndDate &&
                      details.expectedEndDate <= details.startDate && (
                        <p className="text-xs font-medium text-red-600">
                          End Date must be after Start Date.
                        </p>
                      )}
                  </div>

                  <div className="flex flex-wrap gap-2 sm:justify-end">
                    <button
                      onClick={() =>
                        handleRegistrationAction(intern._id, "approve")
                      }
                      disabled={
                        isProcessing ||
                        departmentsLoading ||
                        batchesLoading
                      }
                      className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                      {isProcessing ? (
                        <LoaderCircle
                          size={16}
                          className="animate-spin"
                        />
                      ) : (
                        <UserCheck size={16} />
                      )}
                      Approve
                    </button>

                    <button
                      onClick={() =>
                        handleRegistrationAction(intern._id, "reject")
                      }
                      disabled={isProcessing}
                      className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                    >
                      <UserX size={16} />
                      Reject
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* All Intern Accounts */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="font-semibold text-slate-800">
            Intern Accounts
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            {filteredInterns.length} intern account(s) found
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <LoaderCircle
              className="animate-spin text-violet-500"
              size={28}
            />
          </div>
        ) : filteredInterns.length === 0 ? (
          <div className="py-16 text-center">
            <Users className="mx-auto text-slate-300" size={36} />
            <p className="mt-3 font-medium text-slate-600">
              No intern accounts found
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredInterns.map((intern) => {
              const isActive = intern.accountStatus === "Active";
              const isDeactivated =
                intern.accountStatus === "Deactivated";
              const isSuspended =
                intern.accountStatus === "Suspended";

              const isProcessing = actionId === intern._id;
              const isSaving = savingId === intern._id;
              const details = getInternDetails(intern);

              return (
                <div
                  key={intern._id}
                  className="space-y-5 px-5 py-5 transition hover:bg-slate-50"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <InternInfo intern={intern} />

                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-sm text-slate-500">
                        Registered{" "}
                        {intern.createdAt
                          ? new Date(intern.createdAt).toLocaleDateString()
                          : "N/A"}
                      </span>

                      <StatusBadge status={intern.accountStatus} />
                    </div>
                  </div>

                  {/* Internship Details */}
                  <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4">
                    <h3 className="font-semibold text-slate-700">
                      Internship Details
                    </h3>

                    <InternshipFields
                      intern={intern}
                      disabled={!isActive || isSaving}
                    />

                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-sm text-slate-500">
                        Calculated Duration:{" "}
                        <strong className="text-violet-700">
                          {intern.internshipDuration || "Not calculated"}
                        </strong>
                      </p>

                      <button
                        onClick={() => handleSaveDetails(intern)}
                        disabled={!isActive || isSaving}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isSaving ? (
                          <>
                            <LoaderCircle
                              size={16}
                              className="animate-spin"
                            />
                            Saving...
                          </>
                        ) : (
                          <>
                            <Save size={16} />
                            Save Internship Details
                          </>
                        )}
                      </button>
                    </div>

                    {details.startDate &&
                      details.expectedEndDate &&
                      details.expectedEndDate <= details.startDate && (
                        <p className="text-xs font-medium text-red-600">
                          End Date must be after Start Date.
                        </p>
                      )}
                  </div>

                  {/* Account Status Actions */}
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-slate-500">
                      {isActive
                        ? "This intern can currently log in."
                        : isSuspended
                          ? "This intern is temporarily suspended and cannot log in."
                          : "This intern is deactivated and cannot log in."}
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {(isActive || isDeactivated) && (
                        <button
                          onClick={() => handleAccountStatus(intern)}
                          disabled={isProcessing}
                          className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${
                            isActive
                              ? "bg-red-600 hover:bg-red-700"
                              : "bg-emerald-600 hover:bg-emerald-700"
                          }`}
                        >
                          {isProcessing ? (
                            <LoaderCircle
                              size={16}
                              className="animate-spin"
                            />
                          ) : (
                            <Power size={16} />
                          )}

                          {isProcessing
                            ? "Processing..."
                            : isActive
                              ? "Deactivate Account"
                              : "Activate Account"}
                        </button>
                      )}

                      {(isActive || isSuspended) && (
                        <button
                          onClick={() => handleSuspension(intern)}
                          disabled={isProcessing}
                          className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
                            isSuspended
                              ? "border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                              : "border border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100"
                          }`}
                        >
                          {isProcessing ? (
                            <LoaderCircle
                              size={16}
                              className="animate-spin"
                            />
                          ) : isSuspended ? (
                            <ShieldCheck size={16} />
                          ) : (
                            <ShieldAlert size={16} />
                          )}

                          {isProcessing
                            ? "Processing..."
                            : isSuspended
                              ? "Unsuspend Account"
                              : "Suspend Account"}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
