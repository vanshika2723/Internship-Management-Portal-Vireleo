
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  GraduationCap,
  Sparkles,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function Login() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Invalid email or password");
      }

      localStorage.setItem("vimp_token", data.token);
      localStorage.setItem("vimp_user", JSON.stringify(data.user));

      if (data.user.role === "Admin") {
        navigate("/admin/dashboard");
      } else if (data.user.role === "Intern") {
        navigate("/intern/dashboard");
      } else {
        setError("Unrecognized user role.");
      }
    } catch (err) {
      setError(
        err.message || "Unable to login. Please check your connection."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f7fc] flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-6xl min-h-[650px] bg-white rounded-3xl shadow-xl shadow-slate-200/60 overflow-hidden grid md:grid-cols-2">

        {/* Left Branding Panel */}
        <div className="relative overflow-hidden bg-[#101a35] text-white p-8 sm:p-12 flex flex-col justify-between">
          <div className="absolute w-80 h-80 bg-blue-500/20 rounded-full blur-3xl -top-32 -right-32" />
          <div className="absolute w-72 h-72 bg-violet-500/20 rounded-full blur-3xl -bottom-32 -left-20" />

          <div className="relative z-10">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 bg-blue-500 rounded-xl flex items-center justify-center font-bold text-xl shadow-lg shadow-blue-500/30">
                V
              </div>

              <div>
                <h1 className="text-xl font-bold tracking-[0.18em]">
                  VIRELEO
                </h1>
                <p className="text-[10px] text-slate-400 tracking-[0.25em]">
                  INTERNSHIP PORTAL
                </p>
              </div>
            </div>

            <div className="mt-20 max-w-md">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-blue-200">
                <Sparkles size={14} />
                Your growth starts here
              </div>

              <h2 className="mt-6 text-4xl sm:text-5xl font-bold leading-tight">
                Build skills.
                <br />
                <span className="text-blue-400">Make an impact.</span>
              </h2>

              <p className="mt-5 text-sm sm:text-base text-slate-300 leading-7">
                Your internship journey, organized in one place. Track your
                progress, manage tasks, share your work and grow with every day.
              </p>
            </div>
          </div>

          <div className="relative z-10 mt-16 space-y-4">
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="w-10 h-10 rounded-xl bg-blue-500/15 text-blue-300 flex items-center justify-center">
                <GraduationCap size={20} />
              </div>

              <div>
                <p className="text-sm font-medium">
                  Learning & Development
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  Structured tasks and guided growth
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="w-10 h-10 rounded-xl bg-violet-500/15 text-violet-300 flex items-center justify-center">
                <ShieldCheck size={20} />
              </div>

              <div>
                <p className="text-sm font-medium">Secure Workspace</p>
                <p className="text-xs text-slate-400 mt-1">
                  A dedicated space for your internship
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Login Form Panel */}
        <div className="flex items-center justify-center p-8 sm:p-12">
          <div className="w-full max-w-md">
            <div className="mb-10">
              <p className="text-sm font-semibold text-blue-600">
                WELCOME BACK
              </p>

              <h2 className="text-3xl font-bold text-slate-900 mt-3">
                Sign in to your account
              </h2>

              <p className="text-sm text-slate-500 mt-2">
                Enter your credentials to access your workspace.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-600">
                  <AlertCircle size={18} className="shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Email address
                </label>

                <input
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                />
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Password
                </label>

                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 pr-12 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              {/* Remember Me & Forgot Password */}
              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="w-4 h-4 accent-blue-600 rounded"
                  />
                  Remember me
                </label>

                <Link
                  to="/forgot-password"
                  className="font-semibold text-blue-600 hover:text-blue-700 transition"
                >
                  Forgot Password?
                </Link>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3.5 transition-all shadow-lg shadow-blue-600/20 hover:shadow-blue-600/30 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <LoaderCircle size={18} className="animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign in
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm text-slate-500">
                Don't have an account?{" "}
                <Link
                  to="/register"
                  className="font-semibold text-blue-600 hover:text-blue-700"
                >
                  Create Account
                </Link>
              </p>
            </div>

            <div className="mt-8 border-t border-slate-100 pt-6 text-center">
              <p className="text-xs text-slate-400">
                Access is provided to authorized VIRELEO interns and administrators.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
