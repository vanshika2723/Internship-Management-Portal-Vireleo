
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
  CheckCircle2,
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

      if (!data.token || !data.user) {
        throw new Error("Invalid login response from server.");
      }

      localStorage.setItem("vimp_token", data.token);
      localStorage.setItem("vimp_user", JSON.stringify(data.user));

      if (data.user.role === "Admin") {
        navigate("/admin/dashboard");
      } else if (data.user.role === "Intern") {
        navigate("/intern/dashboard");
      } else {
        localStorage.removeItem("vimp_token");
        localStorage.removeItem("vimp_user");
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
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-violet-50 via-white to-purple-50 px-3 py-8 sm:px-6 lg:px-8">

      {/* Background Decorations */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-violet-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-purple-200/40 blur-3xl" />

      {/* Back to Home */}
      <Link
        to="/"
        className="absolute left-5 top-5 z-20 flex items-center gap-2 rounded-xl border border-violet-100 bg-white/80 px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-violet-300 hover:text-violet-700 sm:left-8 sm:top-8"
      >
        <ArrowRight size={16} className="rotate-180" />
        Back to Home
      </Link>

      {/* Main Card */}
      <div className="relative z-10 grid w-full max-w-6xl overflow-hidden rounded-3xl border border-white bg-white shadow-2xl shadow-violet-100/80 md:grid-cols-2">

        {/* Left Branding Panel */}
        <div className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-violet-700 via-violet-800 to-purple-950 p-8 text-white sm:p-12">

          {/* Decorative Shapes */}
          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full border-[45px] border-white/5" />
          <div className="pointer-events-none absolute -bottom-28 -left-20 h-80 w-80 rounded-full bg-purple-400/10 blur-2xl" />

          <div className="relative z-10">

            {/* Logo */}
            <Link to="/" className="inline-flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-2xl font-extrabold text-violet-700 shadow-lg">
                V
              </div>

              <div>
                <h1 className="text-xl font-extrabold tracking-[0.18em]">
                  VIRELEO
                </h1>
                <p className="text-[10px] font-semibold tracking-[0.25em] text-violet-200">
                  INTERNSHIP PORTAL
                </p>
              </div>
            </Link>

            {/* Welcome Content */}
            <div className="mt-20 max-w-md">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-violet-100">
                <Sparkles size={15} />
                Your growth starts here
              </div>

              <h2 className="mt-7 text-4xl font-extrabold leading-tight sm:text-5xl">
                Learn. Build.
                <span className="mt-2 block text-purple-200">
                  Grow with VIRELEO.
                </span>
              </h2>

              <p className="mt-6 text-sm leading-8 text-violet-100 sm:text-base">
                Your internship journey, organized in one place.
                Track your progress, manage tasks, share your work
                and grow with every day.
              </p>
            </div>
          </div>

          {/* Benefits */}
          <div className="relative z-10 mt-16 space-y-4">

            <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15 text-purple-100">
                <GraduationCap size={23} />
              </div>

              <div>
                <p className="text-sm font-bold">
                  Learning & Development
                </p>
                <p className="mt-1 text-xs text-violet-200">
                  Structured tasks and guided growth
                </p>
              </div>

              <CheckCircle2 className="ml-auto text-purple-200" size={20} />
            </div>

            <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15 text-purple-100">
                <ShieldCheck size={23} />
              </div>

              <div>
                <p className="text-sm font-bold">
                  Secure Workspace
                </p>
                <p className="mt-1 text-xs text-violet-200">
                  Dedicated internship management
                </p>
              </div>

              <CheckCircle2 className="ml-auto text-purple-200" size={20} />
            </div>
          </div>

          <p className="relative z-10 mt-10 text-xs text-violet-200">
            © {new Date().getFullYear()} VIRELEO. All rights reserved.
          </p>
        </div>

        {/* Right Login Panel */}
        <div className="flex items-center justify-center p-6 sm:p-12 lg:p-14">
          <div className="w-full max-w-md">

            {/* Heading */}
            <div className="mb-9">
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-violet-700">
                <ShieldCheck size={28} />
              </div>

              <p className="text-sm font-bold uppercase tracking-[2px] text-violet-600">
                Welcome Back
              </p>

              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                Sign in to your account
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                Enter your credentials to access your VIRELEO workspace.
              </p>
            </div>

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-5">

              {/* Error Message */}
              {error && (
                <div className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-600">
                  <AlertCircle size={19} className="mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Email */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Email Address
                </label>

                <input
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-500/10"
                />
              </div>

              {/* Password */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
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
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 pr-12 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-500/10"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-violet-700"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>
              </div>

              {/* Remember & Forgot Password */}
              <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
                <label className="flex cursor-pointer items-center gap-2 text-slate-600">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="h-4 w-4 rounded accent-violet-600"
                  />
                  Remember me
                </label>

                <Link
                  to="/forgot-password"
                  className="font-semibold text-violet-600 transition hover:text-violet-800"
                >
                  Forgot Password?
                </Link>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-3.5 font-bold text-white shadow-lg shadow-violet-200 transition duration-300 hover:-translate-y-0.5 hover:bg-violet-700 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <LoaderCircle size={19} className="animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign In
                    <ArrowRight size={19} />
                  </>
                )}
              </button>
            </form>

            {/* Register Link */}
            <div className="mt-7 text-center">
              <p className="text-sm text-slate-500">
                Don't have an account?{" "}
                <Link
                  to="/register"
                  className="font-bold text-violet-600 transition hover:text-violet-800"
                >
                  Create Account
                </Link>
              </p>
            </div>

            {/* Security Note */}
            <div className="mt-9 border-t border-slate-100 pt-6 text-center">
              <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
                <ShieldCheck size={15} />
                Secure access for authorized VIRELEO users
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
