
import { useEffect, useState } from "react";
import {
  User,
  Mail,
  Phone,
  GraduationCap,
  Save,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  CalendarDays,
  Clock3,
  BriefcaseBusiness,
  LockKeyhole,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Format internship start date
const formatDate = (date) => {
  if (!date) return "Not assigned yet";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not assigned yet";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

export default function Profile() {
  const [profile, setProfile] = useState({
    fullName: "",
    email: "",
    phone: "",
    university: "",
    department: "",
    batch: "",
    supervisor: "",
    startDate: null,
    internshipDuration: "",
    githubProfile: "",
    linkedinProfile: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
const [passwordData, setPasswordData] = useState({
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
});

const [passwordSaving, setPasswordSaving] = useState(false);
const [passwordMessage, setPasswordMessage] = useState("");
const [passwordError, setPasswordError] = useState("");
  const token = localStorage.getItem("vimp_token");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch(`${API_URL}/profile`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load profile");
        }

        setProfile((prev) => ({
          ...prev,
          ...data.profile,
        }));
      } catch (err) {
        setError(err.message || "Unable to load profile");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [token]);

  const handleChange = (e) => {
    setProfile((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));

    setMessage("");
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch(`${API_URL}/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          fullName: profile.fullName,
          phone: profile.phone,
          university: profile.university,
          githubProfile: profile.githubProfile,
          linkedinProfile: profile.linkedinProfile,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Profile update failed");
      }

      setProfile((prev) => ({
        ...prev,
        ...data.profile,
      }));

      setMessage("Profile updated successfully!");
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };
const handlePasswordChange = async (e) => {
  e.preventDefault();

  setPasswordMessage("");
  setPasswordError("");

  if (
    !passwordData.currentPassword ||
    !passwordData.newPassword ||
    !passwordData.confirmPassword
  ) {
    setPasswordError("Please fill all password fields.");
    return;
  }

  if (passwordData.newPassword.length < 6) {
    setPasswordError("New password must be at least 6 characters.");
    return;
  }

  if (passwordData.newPassword !== passwordData.confirmPassword) {
    setPasswordError("New password and confirm password do not match.");
    return;
  }

  setPasswordSaving(true);

  try {
    const response = await fetch(`${API_URL}/auth/change-password`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(passwordData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Password change failed.");
    }

    setPasswordMessage(data.message || "Password changed successfully!");

    setPasswordData({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
  } catch (err) {
    setPasswordError(err.message || "Something went wrong.");
  } finally {
    setPasswordSaving(false);
  }
};
  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50";

  const readOnlyClass =
    `${inputClass} cursor-not-allowed bg-slate-50`;

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoaderCircle className="animate-spin text-blue-600" size={28} />
        <span className="ml-3 text-slate-500">
          Loading profile...
        </span>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pb-10">

      {/* Page Header */}
      <div>
        <p className="text-sm font-medium text-blue-600">
          Account Settings
        </p>

        <h1 className="mt-1 text-2xl font-bold text-slate-800">
          My Profile
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Manage your personal information and professional links.
        </p>
      </div>

      {/* Profile Card */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        {/* Profile Header */}
        <div className="flex flex-col gap-4 border-b border-slate-100 bg-slate-50/70 p-6 sm:flex-row sm:items-center">

          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
            <User size={30} />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-slate-800">
              {profile.fullName || "Intern"}
            </h2>

            <p className="text-sm text-slate-500">
              {profile.department || "Intern"}
              {profile.batch ? ` • ${profile.batch}` : ""}
            </p>

            <p className="mt-1 text-xs text-emerald-600">
              Internship Portal Member
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 p-6">

          {/* Success Message */}
          {message && (
            <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">
              <CheckCircle2 size={18} />
              {message}
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="flex items-center gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-600">
              <AlertCircle size={18} />
              {error}
            </div>
          )}

          {/* Personal Information */}
          <div>
            <h3 className="mb-4 text-sm font-semibold text-slate-800">
              Personal Information
            </h3>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

              {/* Full Name */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-600">
                  Full Name
                </label>

                <div className="relative">
                  <User
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    name="fullName"
                    value={profile.fullName}
                    onChange={handleChange}
                    required
                    className={`${inputClass} pl-10`}
                    placeholder="Enter your full name"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-600">
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="email"
                    value={profile.email}
                    readOnly
                    className={`${readOnlyClass} pl-10`}
                  />
                </div>

                <p className="mt-1 text-xs text-slate-400">
                  Email address cannot be changed.
                </p>
              </div>

              {/* Phone */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-600">
                  Phone Number
                </label>

                <div className="relative">
                  <Phone
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    name="phone"
                    value={profile.phone}
                    onChange={handleChange}
                    className={`${inputClass} pl-10`}
                    placeholder="Enter phone number"
                  />
                </div>
              </div>

              {/* University */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-600">
                  University / Institute
                </label>

                <div className="relative">
                  <GraduationCap
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    name="university"
                    value={profile.university}
                    onChange={handleChange}
                    className={`${inputClass} pl-10`}
                    placeholder="Enter university name"
                  />
                </div>
              </div>

              {/* Department */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-600">
                  Department
                </label>

                <input
                  value={profile.department || ""}
                  readOnly
                  className={readOnlyClass}
                />
              </div>

              {/* Batch */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-600">
                  Batch
                </label>

                <input
                  value={profile.batch || ""}
                  readOnly
                  className={readOnlyClass}
                />
              </div>

            </div>
          </div>

          {/* Internship Information */}
          <div className="border-t border-slate-100 pt-6">

            <h3 className="mb-4 text-sm font-semibold text-slate-800">
              Internship Information
            </h3>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

              {/* Supervisor */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-600">
                  Supervisor
                </label>

                <div className="relative">
                  <User
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    value={profile.supervisor || ""}
                    readOnly
                    className={`${readOnlyClass} pl-10`}
                    placeholder="Not assigned yet"
                  />
                </div>
              </div>

              {/* Start Date */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-600">
                  Internship Start Date
                </label>

                <div className="relative">
                  <CalendarDays
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    value={formatDate(profile.startDate)}
                    readOnly
                    className={`${readOnlyClass} pl-10`}
                  />
                </div>
              </div>

              {/* Internship Duration */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-600">
                  Internship Duration
                </label>

                <div className="relative">
                  <Clock3
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    value={profile.internshipDuration || ""}
                    readOnly
                    className={`${readOnlyClass} pl-10`}
                    placeholder="Not assigned yet"
                  />
                </div>
              </div>

            </div>

            <p className="mt-3 text-xs text-slate-400">
              Internship details are managed by the Admin.
            </p>
          </div>

          {/* Professional Links */}
          <div className="border-t border-slate-100 pt-6">

            <h3 className="mb-4 text-sm font-semibold text-slate-800">
              Professional Links
            </h3>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

              {/* GitHub */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-600">
                  GitHub Profile
                </label>

                <div className="relative">
                  <User
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    name="githubProfile"
                    type="url"
                    value={profile.githubProfile || ""}
                    onChange={handleChange}
                    className={`${inputClass} pl-10`}
                    placeholder="https://github.com/username"
                  />
                </div>
              </div>

              {/* LinkedIn */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-600">
                  LinkedIn Profile
                </label>

                <div className="relative">
                  <User
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    name="linkedinProfile"
                    type="url"
                    value={profile.linkedinProfile || ""}
                    onChange={handleChange}
                    className={`${inputClass} pl-10`}
                    placeholder="https://linkedin.com/in/username"
                  />
                </div>
              </div>

            </div>
          </div>

          {/* Save Button */}
          <div className="flex justify-end border-t border-slate-100 pt-5">

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <>
                  <LoaderCircle size={17} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={17} />
                  Save Changes
                </>
              )}
            </button>

          </div>

        </form>
      </div>
      {/* Change Password Card */}
<div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

  <div className="flex items-center gap-3 border-b border-slate-100 bg-slate-50/70 p-6">
    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
      <LockKeyhole size={23} />
    </div>

    <div>
      <h2 className="text-lg font-semibold text-slate-800">
        Change Password
      </h2>

      <p className="text-sm text-slate-500">
        Update your account password securely.
      </p>
    </div>
  </div>

  <form onSubmit={handlePasswordChange} className="space-y-5 p-6">

    {passwordMessage && (
      <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">
        <CheckCircle2 size={18} />
        {passwordMessage}
      </div>
    )}

    {passwordError && (
      <div className="flex items-center gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-600">
        <AlertCircle size={18} />
        {passwordError}
      </div>
    )}

    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

      <div>
        <label className="mb-2 block text-sm font-medium text-slate-600">
          Current Password
        </label>

        <input
          type="password"
          value={passwordData.currentPassword}
          onChange={(e) =>
            setPasswordData({
              ...passwordData,
              currentPassword: e.target.value,
            })
          }
          className={inputClass}
          placeholder="Enter current password"
          required
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-slate-600">
          New Password
        </label>

        <input
          type="password"
          value={passwordData.newPassword}
          onChange={(e) =>
            setPasswordData({
              ...passwordData,
              newPassword: e.target.value,
            })
          }
          className={inputClass}
          placeholder="Enter new password"
          minLength={6}
          required
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-slate-600">
          Confirm New Password
        </label>

        <input
          type="password"
          value={passwordData.confirmPassword}
          onChange={(e) =>
            setPasswordData({
              ...passwordData,
              confirmPassword: e.target.value,
            })
          }
          className={inputClass}
          placeholder="Confirm new password"
          minLength={6}
          required
        />
      </div>

    </div>

    <div className="flex justify-end border-t border-slate-100 pt-5">

      <button
        type="submit"
        disabled={passwordSaving}
        className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {passwordSaving ? (
          <>
            <LoaderCircle size={17} className="animate-spin" />
            Updating...
          </>
        ) : (
          <>
            <LockKeyhole size={17} />
            Update Password
          </>
        )}
      </button>

    </div>

  </form>
</div>
    </div>
  );
}
