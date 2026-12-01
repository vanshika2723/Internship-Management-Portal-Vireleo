
import { Link } from "react-router-dom";
import {
  Users,
  ClipboardList,
  Clock,
  CheckCircle2,
  ArrowRight,
  GraduationCap,
} from "lucide-react";

export default function Dashboard() {
  const cards = [
    {
      title: "Manage Interns",
      description: "View and manage registered interns.",
      icon: Users,
      link: "#",
      color: "blue",
    },
    {
      title: "Weekly Tasks",
      description: "Create and assign weekly tasks to interns.",
      icon: ClipboardList,
      link: "/admin/weekly-tasks",
      color: "violet",
    },
    {
      title: "Pending Approvals",
      description: "Review intern registrations.",
      icon: Clock,
      link: "#",
      color: "amber",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-violet-600">
            <GraduationCap size={18} />
            VIRELEO INTERNSHIP PORTAL
          </div>

          <h1 className="text-3xl font-bold text-slate-900">
            Admin Dashboard
          </h1>

          <p className="mt-2 text-slate-500">
            Manage interns, tasks and internship activities from one place.
          </p>
        </div>

        {/* Overview */}
        <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card, index) => {
            const Icon = card.icon;

            return (
              <div
                key={index}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                  <Icon size={24} />
                </div>

                <h2 className="text-lg font-semibold text-slate-800">
                  {card.title}
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  {card.description}
                </p>

                <Link
                  to={card.link}
                  className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-violet-600 hover:text-violet-700"
                >
                  Open Module <ArrowRight size={16} />
                </Link>
              </div>
            );
          })}
        </div>

        {/* Welcome section */}
        <div className="rounded-2xl bg-violet-600 p-7 text-white shadow-sm">
          <div className="flex items-center gap-3">
            <CheckCircle2 size={26} />
            <h2 className="text-xl font-semibold">Admin Workspace</h2>
          </div>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-violet-100">
            Welcome to the administration workspace. Use the modules above to
            manage internship tasks and intern activities.
          </p>
        </div>
      </div>
    </div>
  );
}
