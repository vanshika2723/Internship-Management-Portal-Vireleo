
import { useEffect, useState } from "react";
import axios from "axios";
import {
  CalendarDays,
  Plus,
  Trash2,
  Loader2,
  Search,
  X,
  PartyPopper,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const Holidays = () => {
  const [holidays, setHolidays] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");

  const [form, setForm] = useState({
    title: "",
    date: "",
    description: "",
  });

  const [message, setMessage] = useState({
    type: "",
    text: "",
  });

  const token = localStorage.getItem("vimp_token");

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  const fetchHolidays = async () => {
    try {
      setLoading(true);

      const { data } = await axios.get(
        `${API_URL}/holidays`,
        { headers }
      );

      setHolidays(data.holidays || []);
    } catch (error) {
      setMessage({
        type: "error",
        text:
          error.response?.data?.message ||
          "Failed to load holidays.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHolidays();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });

    if (!form.title.trim() || !form.date) {
      setMessage({
        type: "error",
        text: "Please enter holiday title and date.",
      });
      return;
    }

    try {
      setSaving(true);

      const { data } = await axios.post(
        `${API_URL}/holidays`,
        {
          title: form.title.trim(),
          date: form.date,
          description: form.description.trim(),
        },
        { headers }
      );

      setHolidays((prev) =>
        [...prev, data.holiday].sort(
          (a, b) => new Date(a.date) - new Date(b.date)
        )
      );

      setForm({
        title: "",
        date: "",
        description: "",
      });

      setMessage({
        type: "success",
        text: "Holiday added successfully!",
      });
    } catch (error) {
      setMessage({
        type: "error",
        text:
          error.response?.data?.message ||
          "Failed to add holiday.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this holiday?"
    );

    if (!confirmed) return;

    try {
      await axios.delete(
        `${API_URL}/holidays/${id}`,
        { headers }
      );

      setHolidays((prev) =>
        prev.filter((holiday) => holiday._id !== id)
      );

      setMessage({
        type: "success",
        text: "Holiday deleted successfully!",
      });
    } catch (error) {
      setMessage({
        type: "error",
        text:
          error.response?.data?.message ||
          "Failed to delete holiday.",
      });
    }
  };

  const filteredHolidays = holidays.filter((holiday) =>
    `${holiday.title} ${holiday.description || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });

  return (
    <div className="w-full min-h-screen bg-slate-50 p-4 sm:p-6">
      <div className="mx-auto max-w-6xl space-y-6">

        {/* Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-violet-600">
              <CalendarDays size={21} />
              <span className="text-sm font-semibold">
                Attendance Management
              </span>
            </div>

            <h1 className="mt-2 text-2xl font-bold text-slate-800">
              Holiday Management
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Add and manage official internship holidays.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-violet-100 bg-white px-4 py-3">
            <PartyPopper className="text-violet-600" size={20} />
            <div>
              <p className="text-xs text-slate-500">
                Total Holidays
              </p>
              <p className="text-xl font-bold text-slate-800">
                {holidays.length}
              </p>
            </div>
          </div>
        </div>

        {/* Message */}
        {message.text && (
          <div
            className={`flex items-center justify-between rounded-xl border p-3 text-sm ${
              message.type === "success"
                ? "border-green-200 bg-green-50 text-green-700"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            {message.text}

            <button
              onClick={() =>
                setMessage({ type: "", text: "" })
              }
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* Add Holiday Form */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-5 flex items-center gap-2 text-lg font-semibold text-slate-800">
            <Plus size={20} className="text-violet-600" />
            Add New Holiday
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Holiday Name *
                </label>

                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. Independence Day"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Holiday Date *
                </label>

                <input
                  type="date"
                  name="date"
                  value={form.date}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                  required
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Description
              </label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Optional holiday details..."
                rows={3}
                className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Plus size={18} />
              )}
              {saving ? "Adding..." : "Add Holiday"}
            </button>
          </form>
        </div>

        {/* Holiday List */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold text-slate-800">
                All Holidays
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Manage your official holiday calendar.
              </p>
            </div>

            <div className="relative w-full sm:w-64">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search holidays..."
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-violet-500"
              />
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-14">
              <Loader2
                size={28}
                className="animate-spin text-violet-600"
              />
            </div>
          ) : filteredHolidays.length === 0 ? (
            <div className="py-14 text-center">
              <CalendarDays
                size={38}
                className="mx-auto mb-3 text-slate-300"
              />
              <p className="font-medium text-slate-700">
                No holidays found
              </p>
              <p className="mt-1 text-sm text-slate-400">
                Add a holiday to get started.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-4 font-semibold">
                      Holiday
                    </th>
                    <th className="px-5 py-4 font-semibold">
                      Date
                    </th>
                    <th className="px-5 py-4 font-semibold">
                      Description
                    </th>
                    <th className="px-5 py-4 text-right font-semibold">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredHolidays.map((holiday) => (
                    <tr
                      key={holiday._id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="px-5 py-4 font-medium text-slate-800">
                        {holiday.title}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        {formatDate(holiday.date)}
                      </td>

                      <td className="max-w-xs px-5 py-4 text-slate-500">
                        {holiday.description || "—"}
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() =>
                            handleDelete(holiday._id)
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-red-100 px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50"
                        >
                          <Trash2 size={15} />
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default Holidays;
