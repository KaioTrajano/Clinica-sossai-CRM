import { Bell, Search, LogOut } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";

export function Header() {
  const { user, signOut } = useAuth();

  return (
    <header className="flex h-16 shrink-0 items-center gap-x-4 border-b border-slate-200 bg-white px-4 sm:gap-x-6 sm:px-6 lg:px-8">
      <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6">
        <form className="relative flex flex-1" action="#" method="GET">
          <label htmlFor="search-field" className="sr-only">
            Buscar
          </label>
          <Search
            className="pointer-events-none absolute inset-y-0 left-0 h-full w-5 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="search-field"
            className="block h-full w-full border-0 py-0 pl-8 pr-0 text-slate-900 placeholder:text-slate-400 focus:ring-0 sm:text-sm outline-none"
            placeholder="Buscar pacientes, profissionais, consultas..."
            type="search"
            name="search"
          />
        </form>
        <div className="flex items-center gap-x-4 lg:gap-x-6">
          <button
            type="button"
            className="-m-2.5 p-2.5 text-slate-400 hover:text-slate-500 relative"
          >
            <span className="sr-only">Ver notificações</span>
            <Bell className="h-6 w-6" aria-hidden="true" />
            <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
          </button>

          {/* Separator */}
          <div className="hidden lg:block lg:h-6 lg:w-px lg:bg-slate-200" aria-hidden="true" />

          {/* Profile dropdown */}
          <div className="flex items-center gap-x-4">
            <div className="flex flex-col items-end">
              <span className="text-sm font-semibold leading-6 text-slate-900" aria-hidden="true">
                {user?.email || 'Usuário'}
              </span>
              <span className="text-xs leading-4 text-slate-500">Administrador</span>
            </div>
            <button
              onClick={signOut}
              className="rounded-full bg-slate-50 p-2 text-slate-400 hover:text-slate-500 hover:bg-slate-100 transition-colors"
              title="Sair"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
