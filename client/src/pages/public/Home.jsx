
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  ShieldCheck,
  ClipboardCheck,
  CalendarDays,
  FileText,
  Award,
  BarChart3,
  Users,
  CheckCircle2,
  Clock3,
  GraduationCap,
  Search,
  Menu,
  X,
} from "lucide-react";

const features = [
  {
    icon: CalendarDays,
    title: "Smart Attendance",
    description:
      "Track daily attendance, working hours and leave requests through one simple workspace.",
  },
  {
    icon: ClipboardCheck,
    title: "Daily Task Tracking",
    description:
      "View assigned tasks, submit daily progress and keep your work organized.",
  },
  {
    icon: BarChart3,
    title: "Performance Reviews",
    description:
      "Monitor weekly progress, receive feedback and track your internship journey.",
  },
  {
    icon: FileText,
    title: "Digital Documents",
    description:
      "Access your official offer letter and completion certificate in one place.",
  },
  {
    icon: Users,
    title: "Centralized Workspace",
    description:
      "Connect interns and administrators through a structured management portal.",
  },
  {
    icon: ShieldCheck,
    title: "Verified Certificates",
    description:
      "Verify VIRELEO internship certificates using a unique certificate ID or QR code.",
  },
];

const steps = [
  {
    number: "01",
    title: "Join VIRELEO",
    description: "Register your account and complete your intern profile.",
  },
  {
    number: "02",
    title: "Learn & Work",
    description: "Complete daily tasks, mark attendance and submit progress.",
  },
  {
    number: "03",
    title: "Get Reviewed",
    description: "Receive feedback and track your weekly performance.",
  },
  {
    number: "04",
    title: "Earn Recognition",
    description: "Complete your internship and receive your certificate.",
  },
];

export default function Home() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-white text-slate-800">

      {/* ================= NAVBAR ================= */}
      <header className="sticky top-0 z-50 w-full border-b border-slate-100 bg-white/95 backdrop-blur">

        <div className="flex w-full items-center justify-between px-4 py-4 sm:px-6 lg:px-10">

          {/* Logo */}
          <Link to="/" onClick={closeMenu} className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-600 text-xl font-bold text-white shadow-lg shadow-violet-200">
              V
            </div>

            <div>
              <h1 className="text-xl font-extrabold tracking-wide text-slate-900">
                VIRELEO
              </h1>
              <p className="text-[10px] font-semibold tracking-[2px] text-slate-500">
                INTERNSHIP PORTAL
              </p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-6 lg:gap-8 md:flex">
            <a
              href="#features"
              className="text-sm font-medium text-slate-600 transition hover:text-violet-600"
            >
              Features
            </a>

            <a
              href="#how-it-works"
              className="text-sm font-medium text-slate-600 transition hover:text-violet-600"
            >
              How It Works
            </a>

            <Link
              to="/verify-certificate"
              className="text-sm font-medium text-slate-600 transition hover:text-violet-600"
            >
              Verify Certificate
            </Link>
          </nav>

          {/* Desktop Buttons */}
          <div className="hidden items-center gap-3 md:flex">
            <Link
              to="/login"
              className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Login
            </Link>

            <Link
              to="/register"
              className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-violet-200 transition hover:bg-violet-700"
            >
              Get Started
              <ArrowUpRight className="ml-1 inline" size={16} />
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            className="rounded-xl border border-slate-200 p-2 text-slate-700 transition hover:bg-slate-100 md:hidden"
          >
            {mobileMenuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="border-t border-slate-100 bg-white px-4 py-4 shadow-lg md:hidden">

            <nav className="flex flex-col gap-2">
              <a
                href="#features"
                onClick={closeMenu}
                className="rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-violet-50 hover:text-violet-600"
              >
                Features
              </a>

              <a
                href="#how-it-works"
                onClick={closeMenu}
                className="rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-violet-50 hover:text-violet-600"
              >
                How It Works
              </a>

              <Link
                to="/verify-certificate"
                onClick={closeMenu}
                className="rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-violet-50 hover:text-violet-600"
              >
                Verify Certificate
              </Link>

              <div className="my-2 border-t border-slate-100" />

              <Link
                to="/login"
                onClick={closeMenu}
                className="rounded-xl border border-slate-200 px-4 py-3 text-center text-sm font-semibold text-slate-700"
              >
                Login
              </Link>

              <Link
                to="/register"
                onClick={closeMenu}
                className="rounded-xl bg-violet-600 px-4 py-3 text-center text-sm font-semibold text-white hover:bg-violet-700"
              >
                Get Started
                <ArrowUpRight className="ml-1 inline" size={16} />
              </Link>
            </nav>
          </div>
        )}
      </header>

      {/* ================= HERO SECTION ================= */}
      <section className="relative w-full overflow-hidden bg-gradient-to-br from-violet-50 via-white to-blue-50">

        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-violet-200/40 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-blue-200/40 blur-3xl" />

        <div className="relative grid w-full items-center gap-10 px-4 py-16 sm:px-6 md:grid-cols-2 md:gap-8 md:py-24 lg:gap-12 lg:px-10 lg:py-28">

          {/* Hero Content */}
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-violet-100 bg-white px-4 py-2 text-xs font-bold text-violet-700 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-green-500" />
              YOUR INTERNSHIP JOURNEY STARTS HERE
            </div>

            <h2 className="text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Learn. Build.
              <span className="block text-violet-600">
                Grow with VIRELEO.
              </span>
            </h2>

            <p className="mt-7 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
              One organized platform to manage your internship journey.
              Track attendance, complete tasks, monitor performance and
              celebrate your achievements.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                to="/register"
                className="rounded-xl bg-violet-600 px-6 py-4 font-bold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-1 hover:bg-violet-700 sm:px-7"
              >
                Start Your Journey
                <ArrowRight className="ml-2 inline" size={18} />
              </Link>

              <Link
                to="/login"
                className="rounded-xl border border-slate-200 bg-white px-6 py-4 font-bold text-slate-700 transition hover:border-violet-300 hover:text-violet-700 sm:px-7"
              >
                Intern Login
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap gap-6 text-sm text-slate-600">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-green-600" />
                Track Your Progress
              </span>

              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-green-600" />
                Digital Certificates
              </span>
            </div>
          </div>

          {/* Dashboard Preview */}
          <div className="relative min-w-0">

            <div className="rounded-3xl border border-white bg-white p-4 shadow-2xl shadow-violet-100 sm:p-7">

              <div className="flex items-center justify-between border-b border-slate-100 pb-5">
                <div>
                  <p className="text-sm font-semibold text-slate-500">
                    INTERN WORKSPACE
                  </p>

                  <h3 className="mt-1 text-xl font-extrabold text-slate-900">
                    Your Progress
                  </h3>
                </div>

                <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
                  <GraduationCap size={25} />
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4">

                <div className="rounded-2xl bg-violet-50 p-4 sm:p-5">
                  <Clock3 className="text-violet-600" size={23} />
                  <p className="mt-4 text-xl font-extrabold text-slate-900 sm:text-2xl">
                    Daily
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Attendance Tracking
                  </p>
                </div>

                <div className="rounded-2xl bg-blue-50 p-4 sm:p-5">
                  <ClipboardCheck className="text-blue-600" size={23} />
                  <p className="mt-4 text-xl font-extrabold text-slate-900 sm:text-2xl">
                    Weekly
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Task Submissions
                  </p>
                </div>

                <div className="rounded-2xl bg-green-50 p-4 sm:p-5">
                  <BarChart3 className="text-green-600" size={23} />
                  <p className="mt-4 text-xl font-extrabold text-slate-900 sm:text-2xl">
                    Track
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Your Performance
                  </p>
                </div>

                <div className="rounded-2xl bg-amber-50 p-4 sm:p-5">
                  <Award className="text-amber-600" size={23} />
                  <p className="mt-4 text-xl font-extrabold text-slate-900 sm:text-2xl">
                    Achieve
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Your Certificate
                  </p>
                </div>
              </div>

              <div className="mt-5 rounded-2xl border border-slate-100 p-4 sm:p-5">
                <div className="flex items-center justify-between">
                  <p className="font-bold text-slate-800">
                    Your Journey
                  </p>

                  <span className="text-xs font-semibold text-violet-600">
                    Keep Growing
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((item) => (
                    <div
                      key={item}
                      className="h-2 flex-1 rounded-full bg-violet-100"
                    >
                      <div className="h-2 w-1/2 rounded-full bg-violet-500" />
                    </div>
                  ))}
                </div>

                <p className="mt-3 text-xs text-slate-500">
                  Stay consistent. Every step counts.
                </p>
              </div>
            </div>

            <div className="absolute -bottom-7 left-2 hidden items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-xl sm:flex">
              <div className="rounded-xl bg-green-100 p-3 text-green-700">
                <CheckCircle2 size={22} />
              </div>

              <div>
                <p className="text-sm font-bold text-slate-900">
                  Keep Moving Forward
                </p>
                <p className="text-xs text-slate-500">
                  Your growth matters
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
{/* ================= PORTAL STATISTICS ================= */}
{/* ================= PORTAL STATISTICS ================= */}
<section className="relative z-10 w-full px-3 py-12 sm:px-4 lg:px-5">
  <div className="mx-auto grid w-full max-w-full grid-cols-2 gap-4 lg:grid-cols-4">

    {/* Total Interns */}
    <div className="group rounded-2xl border border-violet-100 bg-white p-6 text-center shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-violet-600 transition group-hover:bg-violet-600 group-hover:text-white">
        <Users size={27} />
      </div>
      <h3 className="mt-4 text-3xl font-extrabold text-slate-900">
        500+
      </h3>
      <p className="mt-2 text-sm font-semibold text-slate-500">
        Total Interns
      </p>
    </div>

    {/* Active Interns */}
    <div className="group rounded-2xl border border-green-100 bg-white p-6 text-center shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-green-50 text-green-600 transition group-hover:bg-green-600 group-hover:text-white">
        <GraduationCap size={27} />
      </div>
      <h3 className="mt-4 text-3xl font-extrabold text-slate-900">
        100+
      </h3>
      <p className="mt-2 text-sm font-semibold text-slate-500">
        Active Interns
      </p>
    </div>

    {/* Completed Internships */}
    <div className="group rounded-2xl border border-amber-100 bg-white p-6 text-center shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 transition group-hover:bg-amber-500 group-hover:text-white">
        <Award size={27} />
      </div>
      <h3 className="mt-4 text-3xl font-extrabold text-slate-900">
        250+
      </h3>
      <p className="mt-2 text-sm font-semibold text-slate-500">
        Completed Internships
      </p>
    </div>

    {/* Departments */}
    <div className="group rounded-2xl border border-blue-100 bg-white p-6 text-center shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
        <ClipboardCheck size={27} />
      </div>
      <h3 className="mt-4 text-3xl font-extrabold text-slate-900">
        10+
      </h3>
      <p className="mt-2 text-sm font-semibold text-slate-500">
        Departments
      </p>
    </div>

  </div>
</section>

{/* ================= WHY CHOOSE VIRELEO ================= */}
<section className="w-full bg-slate-50 px-3 py-20 sm:px-4 lg:px-5 lg:py-24">

  <div className="mx-auto w-full max-w-full">

    {/* Section Heading */}
    <div className="mb-14 text-center">
      <p className="text-sm font-bold uppercase tracking-[3px] text-violet-600">
        Why Choose Us
      </p>

      <h2 className="mt-4 text-3xl font-extrabold text-slate-900 sm:text-4xl">
        Why Choose <span className="text-violet-600">VIRELEO?</span>
      </h2>

      <p className="mx-auto mt-5 max-w-2xl leading-7 text-slate-500">
        We provide an organized internship experience that helps
        students develop practical skills and grow professionally.
      </p>
    </div>

    {/* Why Choose Cards */}
    <div className="grid w-full gap-6 sm:grid-cols-2 lg:grid-cols-4">

      {/* Card 1 */}
      <div className="group rounded-2xl border border-slate-100 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-violet-600 transition group-hover:bg-violet-600 group-hover:text-white">
          <GraduationCap size={28} />
        </div>

        <h3 className="mt-6 text-lg font-bold text-slate-900">
          Real-World Experience
        </h3>

        <p className="mt-3 text-sm leading-7 text-slate-500">
          Work on practical assignments and projects to develop
          skills that matter in the professional world.
        </p>
      </div>

      {/* Card 2 */}
      <div className="group rounded-2xl border border-slate-100 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
          <ShieldCheck size={28} />
        </div>

        <h3 className="mt-6 text-lg font-bold text-slate-900">
          Expert Guidance
        </h3>

        <p className="mt-3 text-sm leading-7 text-slate-500">
          Get structured guidance, supervisor feedback and support
          throughout your internship journey.
        </p>
      </div>

      {/* Card 3 */}
      <div className="group rounded-2xl border border-slate-100 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-green-50 text-green-600 transition group-hover:bg-green-600 group-hover:text-white">
          <BarChart3 size={28} />
        </div>

        <h3 className="mt-6 text-lg font-bold text-slate-900">
          Performance Tracking
        </h3>

        <p className="mt-3 text-sm leading-7 text-slate-500">
          Monitor attendance, daily tasks, weekly progress and
          performance reviews in one workspace.
        </p>
      </div>

      {/* Card 4 */}
      <div className="group rounded-2xl border border-slate-100 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 transition group-hover:bg-amber-500 group-hover:text-white">
          <Award size={28} />
        </div>

        <h3 className="mt-6 text-lg font-bold text-slate-900">
          Career Growth
        </h3>

        <p className="mt-3 text-sm leading-7 text-slate-500">
          Build your portfolio, improve your professional skills
          and receive internship completion recognition.
        </p>
      </div>

    </div>
  </div>
</section>
      {/* ================= FEATURES ================= */}
      <section
        id="features"
        className="w-full scroll-mt-24 px-4 py-20 sm:px-6 lg:px-10 lg:py-24"
      >

        <div className="mb-14 text-center">
          <p className="text-sm font-bold uppercase tracking-[3px] text-violet-600">
            Everything in one place
          </p>

          <h2 className="mt-4 text-3xl font-extrabold text-slate-900 sm:text-4xl">
            Everything You Need to
            <span className="text-violet-600"> Grow</span>
          </h2>

          <p className="mx-auto mt-5 max-w-2xl leading-7 text-slate-500">
            Manage every important part of your internship experience
            with a simple and structured platform.
          </p>
        </div>

        <div className="grid w-full gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <div
                key={feature.title}
                className="group rounded-2xl border border-slate-100 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-violet-200 hover:shadow-xl hover:shadow-violet-50 sm:p-7"
              >
                <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-violet-600 transition group-hover:bg-violet-600 group-hover:text-white">
                  <Icon size={26} />
                </div>

                <h3 className="text-lg font-bold text-slate-900">
                  {feature.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-500">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ================= HOW IT WORKS ================= */}
      <section
        id="how-it-works"
        className="w-full scroll-mt-24 bg-slate-50 px-4 py-20 sm:px-6 lg:px-10 lg:py-24"
      >

        <div className="mb-16 text-center">
          <p className="text-sm font-bold uppercase tracking-[3px] text-violet-600">
            Simple Process
          </p>

          <h2 className="mt-4 text-3xl font-extrabold text-slate-900 sm:text-4xl">
            Your Journey in Four Steps
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-slate-500">
            From joining the portal to completing your internship,
            keep everything organized.
          </p>
        </div>

        <div className="grid w-full gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <div
              key={step.number}
              className="rounded-2xl bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg sm:p-7"
            >
              <span className="text-4xl font-black text-violet-100">
                {step.number}
              </span>

              <h3 className="mt-5 text-lg font-bold text-slate-900">
                {step.title}
              </h3>

              <p className="mt-3 text-sm leading-7 text-slate-500">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ================= CERTIFICATE VERIFICATION ================= */}
      <section className="w-full px-4 py-20 sm:px-6 lg:px-10 lg:py-24">

        <div className="relative w-full overflow-hidden rounded-3xl bg-gradient-to-r from-violet-700 to-indigo-700 px-6 py-12 text-white sm:px-12 sm:py-14 lg:flex lg:items-center lg:justify-between">

          <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border-[35px] border-white/10" />

          <div className="relative max-w-2xl">
            <div className="mb-5 inline-flex rounded-xl bg-white/15 p-3">
              <ShieldCheck size={30} />
            </div>

            <h2 className="text-3xl font-extrabold sm:text-4xl">
              Verify Your Certificate
            </h2>

            <p className="mt-4 leading-7 text-violet-100">
              Verify the authenticity of a VIRELEO internship certificate
              using its unique certificate ID.
            </p>
          </div>

          <Link
            to="/verify-certificate"
            className="relative mt-8 inline-flex items-center justify-center rounded-xl bg-white px-6 py-4 font-bold text-violet-700 transition hover:bg-violet-50 lg:mt-0"
          >
            <Search className="mr-2" size={19} />
            Verify Certificate
            <ArrowUpRight className="ml-2" size={18} />
          </Link>
        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="w-full bg-slate-950 text-white">

        <div className="grid w-full gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-3 lg:px-10">

          {/* Company */}
          <div>
            <Link to="/" className="inline-flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-600 text-xl font-bold text-white">
                V
              </div>

              <div>
                <h2 className="text-2xl font-extrabold tracking-wide">
                  VIRELEO
                </h2>

                <p className="text-[10px] font-semibold tracking-[2px] text-slate-400">
                  INTERNSHIP PORTAL
                </p>
              </div>
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-7 text-slate-400">
              A centralized internship management platform designed
              to make learning, progress tracking and professional
              growth easier.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-bold">Quick Links</h3>

            <div className="mt-5 flex flex-col gap-3 text-sm text-slate-400">
              <Link to="/login" className="transition hover:text-violet-400">
                Intern Login
              </Link>

              <Link to="/register" className="transition hover:text-violet-400">
                Register
              </Link>

              <Link
                to="/verify-certificate"
                className="transition hover:text-violet-400"
              >
                Verify Certificate
              </Link>
            </div>
          </div>

          {/* Journey */}
          <div>
            <h3 className="font-bold">Your Internship Journey</h3>

            <p className="mt-5 text-sm leading-7 text-slate-400">
              Learn new skills, build real projects, receive feedback
              and celebrate your achievements with VIRELEO.
            </p>
          </div>
        </div>

        {/* Copyright */}
        <div className="w-full border-t border-slate-800 px-4 py-6 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} VIRELEO. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
