import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Calendar,
  Users,
  UserCircle,
  DollarSign,
  Video,
  FileText,
  MessageSquare,
  Settings,
  LogOut,
  BrainCircuit,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Agenda", href: "/agenda", icon: Calendar },
  { name: "Pacientes", href: "/pacientes", icon: Users },
  { name: "Profissionais", href: "/profissionais", icon: UserCircle },
  { name: "Financeiro", href: "/financeiro", icon: DollarSign },
  { name: "Teleconsulta", href: "/teleconsulta", icon: Video },
  { name: "Prontuários", href: "/prontuarios", icon: FileText },
  { name: "CRM", href: "/crm", icon: MessageSquare },
  { name: "IA Assistente", href: "/ia-assistente", icon: BrainCircuit },
];

export function Sidebar() {
  const location = useLocation();

  return (
    <div className="flex h-full w-64 flex-col bg-white border-r border-slate-200">
      <div className="flex h-16 shrink-0 items-center px-6 border-b border-slate-200">
        <div className="flex items-center gap-2 text-teal-600 font-bold text-xl">
          <BrainCircuit className="h-8 w-8" />
          <span>Clínica Sossai</span>
        </div>
      </div>
      <div className="flex flex-1 flex-col overflow-y-auto pt-5 pb-4">
        <nav className="flex-1 space-y-1 px-3">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.name}
                to={item.href}
                className={cn(
                  isActive
                    ? "bg-teal-50 text-teal-600"
                    : "text-slate-700 hover:bg-slate-50 hover:text-teal-600",
                  "group flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors",
                )}
              >
                <item.icon
                  className={cn(
                    isActive
                      ? "text-teal-600"
                      : "text-slate-400 group-hover:text-teal-600",
                    "mr-3 h-5 w-5 flex-shrink-0 transition-colors",
                  )}
                  aria-hidden="true"
                />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>
      <div className="flex shrink-0 border-t border-slate-200 p-4">
        <div className="flex items-center gap-3 w-full">
          <div className="flex-shrink-0">
            <div className="h-9 w-9 rounded-full bg-teal-100 flex items-center justify-center text-teal-600 font-bold">
              CS
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-700 truncate">
              Admin Sossai
            </p>
            <p className="text-xs text-slate-500 truncate">
              admin@clinicasossai.com
            </p>
          </div>
          <button className="text-slate-400 hover:text-slate-600">
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
