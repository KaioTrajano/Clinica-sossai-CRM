import { mockFinanceiro } from "@/lib/mockData";
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  CreditCard,
  FileText,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export function Financeiro() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Gestão Financeira
        </h1>
        <div className="flex gap-3">
          <button className="inline-flex items-center justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-slate-900 ring-1 ring-inset ring-slate-300 hover:bg-slate-50">
            <FileText className="h-4 w-4 mr-2" />
            Relatórios
          </button>
          <button className="inline-flex items-center justify-center rounded-md bg-teal-600 px-3 py-2 text-sm font-semibold text-white hover:bg-teal-500">
            <DollarSign className="h-4 w-4 mr-2" />
            Nova Transação
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl bg-white p-6 border border-slate-200">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Faturamento Mensal
            </p>
            <TrendingUp className="h-5 w-5 text-emerald-500" />
          </div>
          <p className="mt-2 text-3xl font-semibold text-slate-900">
            R$ {mockFinanceiro.faturamentoMes.toLocaleString("pt-BR")}
          </p>
          <p className="mt-2 text-sm text-emerald-600">
            +12% em relação ao mês anterior
          </p>
        </div>

        <div className="rounded-xl bg-white p-6 border border-slate-200">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">Lucro Líquido</p>
            <TrendingUp className="h-5 w-5 text-emerald-500" />
          </div>
          <p className="mt-2 text-3xl font-semibold text-slate-900">
            R$ {mockFinanceiro.lucroLiquido.toLocaleString("pt-BR")}
          </p>
          <p className="mt-2 text-sm text-emerald-600">
            +8% em relação ao mês anterior
          </p>
        </div>

        <div className="rounded-xl bg-white p-6 border border-slate-200">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">Repasses Pagos</p>
            <CreditCard className="h-5 w-5 text-teal-500" />
          </div>
          <p className="mt-2 text-3xl font-semibold text-slate-900">
            R$ {mockFinanceiro.repasses.toLocaleString("pt-BR")}
          </p>
          <p className="mt-2 text-sm text-slate-500">Para 12 profissionais</p>
        </div>

        <div className="rounded-xl bg-white p-6 border border-slate-200">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">Inadimplência</p>
            <TrendingDown className="h-5 w-5 text-red-500" />
          </div>
          <p className="mt-2 text-3xl font-semibold text-slate-900">
            R$ {mockFinanceiro.inadimplencia.toLocaleString("pt-BR")}
          </p>
          <p className="mt-2 text-sm text-red-600">5.5% do faturamento</p>
        </div>
      </div>

      {/* Charts & Tables */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-xl bg-white p-6 border border-slate-200">
          <h2 className="text-base font-semibold text-slate-900 mb-4">
            Fluxo de Caixa (6 meses)
          </h2>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={mockFinanceiro.historico}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e2e8f0"
                />
                <XAxis
                  dataKey="mes"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#64748b", fontSize: 12 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#64748b", fontSize: 12 }}
                  tickFormatter={(value) => `R$${value / 1000}k`}
                />
                <Tooltip
                  formatter={(value: number) => [
                    `R$ ${value.toLocaleString("pt-BR")}`,
                    "",
                  ]}
                  cursor={{ fill: "#f1f5f9" }}
                  contentStyle={{
                    borderRadius: "8px",
                    border: "none",
                    boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                  }}
                />
                <Bar
                  dataKey="faturamento"
                  name="Receitas"
                  fill="#0d9488"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="lucro"
                  name="Lucro"
                  fill="#3b82f6"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl bg-white p-6 border border-slate-200">
          <h2 className="text-base font-semibold text-slate-900 mb-4">
            Próximos Vencimentos
          </h2>
          <div className="flow-root">
            <ul role="list" className="-my-5 divide-y divide-slate-200">
              {[
                {
                  id: 1,
                  desc: "Aluguel Clínica",
                  valor: 4500,
                  data: "12/03/2026",
                  tipo: "despesa",
                },
                {
                  id: 2,
                  desc: "Repasse Dra. Beatriz",
                  valor: 3200,
                  data: "15/03/2026",
                  tipo: "repasse",
                },
                {
                  id: 3,
                  desc: "Internet/Telefonia",
                  valor: 350,
                  data: "15/03/2026",
                  tipo: "despesa",
                },
                {
                  id: 4,
                  desc: "Repasse Dr. Rafael",
                  valor: 2800,
                  data: "15/03/2026",
                  tipo: "repasse",
                },
                {
                  id: 5,
                  desc: "Marketing (Google Ads)",
                  valor: 1500,
                  data: "20/03/2026",
                  tipo: "despesa",
                },
              ].map((item) => (
                <li key={item.id} className="py-4">
                  <div className="flex items-center space-x-4">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-900">
                        {item.desc}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        Vence em {item.data}
                      </p>
                    </div>
                    <div>
                      <span className="text-sm font-semibold text-slate-900">
                        R$ {item.valor.toLocaleString("pt-BR")}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-6">
            <button className="w-full rounded-md bg-white px-3 py-2 text-sm font-semibold text-slate-900 ring-1 ring-inset ring-slate-300 hover:bg-slate-50">
              Ver todas as contas a pagar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
