import { useState, useEffect } from "react";
import {
  Users,
  Calendar,
  DollarSign,
  Activity,
} from "lucide-react";
import { mockFinanceiro } from "@/lib/mockData";
import { supabase } from "@/lib/supabase";
import { Link } from "react-router-dom";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export function Dashboard() {
  const [statsData, setStatsData] = useState({
    pacientesAtivos: 0,
    consultasHoje: 0,
    faturamentoMensal: 0,
    taxaAbandono: "0.0"
  });
  const [proximasConsultas, setProximasConsultas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      // Get current date in Brazil timezone
      const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
      
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });

      try {
        // 1. Pacientes Ativos
        const { count: pacientesCount } = await supabase
          .from('pacientes')
          .select('*', { count: 'exact', head: true });

        // 2. Consultas Hoje
        const { count: consultasHojeCount } = await supabase
          .from('consultas')
          .select('*', { count: 'exact', head: true })
          .eq('data_consulta', today);

        // 3. Faturamento Mensal
        const { data: transacoes } = await supabase
          .from('transacoes_financeiras')
          .select('valor')
          .eq('tipo_transacao', 'Receita')
          .eq('status', 'Pago')
          .gte('data_pagamento', startOfMonth);
        
        const faturamento = transacoes?.reduce((acc, curr) => acc + Number(curr.valor), 0) || 0;

        // 4. Taxa de Abandono
        const { count: totalConsultas } = await supabase
          .from('consultas')
          .select('*', { count: 'exact', head: true });
        const { count: faltas } = await supabase
          .from('consultas')
          .select('*', { count: 'exact', head: true })
          .in('status', ['Falta', 'Cancelada']);
        
        const taxa = totalConsultas ? ((faltas || 0) / totalConsultas) * 100 : 0;

        setStatsData({
          pacientesAtivos: pacientesCount || 0,
          consultasHoje: consultasHojeCount || 0,
          faturamentoMensal: faturamento,
          taxaAbandono: taxa.toFixed(1)
        });

        // 5. Próximas Consultas
        const { data: consultasData } = await supabase
          .from('consultas')
          .select(`
            id, 
            data_consulta, 
            horario_inicio, 
            status, 
            tipo_atendimento, 
            pacientes (nome), 
            profissionais (nome)
          `)
          .gte('data_consulta', today)
          .order('data_consulta', { ascending: true })
          .order('horario_inicio', { ascending: true })
          .limit(5);

        setProximasConsultas(consultasData || []);
      } catch (error) {
        console.error("Erro ao carregar dados do dashboard:", error);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  function formatarData(dataStr: string) {
    if (!dataStr) return "";
    const [ano, mes, dia] = dataStr.split('-');
    return `${dia}/${mes}`;
  }

  function formatarHorario(horarioStr: string) {
    if (!horarioStr) return "";
    // Remove os milissegundos/segundos (ex: "07:00:00" -> "07:00")
    return horarioStr.substring(0, 5);
  }

  const stats = [
    {
      name: "Total de Pacientes",
      value: statsData.pacientesAtivos.toString(),
      icon: Users,
      change: "",
      changeType: "neutral",
    },
    {
      name: "Consultas Hoje",
      value: statsData.consultasHoje.toString(),
      icon: Calendar,
      change: "",
      changeType: "neutral",
    },
    {
      name: "Faturamento Mensal",
      value: `R$ ${statsData.faturamentoMensal.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`,
      icon: DollarSign,
      change: "",
      changeType: "neutral",
    },
    {
      name: "Taxa de Abandono",
      value: `${statsData.taxaAbandono}%`,
      icon: Activity,
      change: "",
      changeType: "neutral",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Dashboard Administrativo
        </h1>
        <div className="flex items-center gap-2">
          <span className="text-sm text-slate-500">
            Última atualização: Hoje
          </span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((item) => (
          <div
            key={item.name}
            className="relative overflow-hidden rounded-xl bg-white p-6 border border-slate-200"
          >
            <dt>
              <div className="absolute rounded-md bg-teal-50 p-3">
                <item.icon
                  className="h-6 w-6 text-teal-600"
                  aria-hidden="true"
                />
              </div>
              <p className="ml-16 truncate text-sm font-medium text-slate-500">
                {item.name}
              </p>
            </dt>
            <dd className="ml-16 flex items-baseline pb-1 sm:pb-2">
              <p className="text-2xl font-semibold text-slate-900">
                {loading ? "..." : item.value}
              </p>
            </dd>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Charts */}
        <div className="rounded-xl bg-white p-6 border border-slate-200">
          <h2 className="text-base font-semibold text-slate-900 mb-4">
            Faturamento vs Lucro (6 meses)
          </h2>
          <div className="h-72 w-full">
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
                  name="Faturamento"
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

        {/* Next Appointments */}
        <div className="rounded-xl bg-white p-6 border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900">
              Próximas Consultas
            </h2>
            <Link to="/agenda" className="text-sm font-medium text-teal-600 hover:text-teal-500">
              Ver agenda completa
            </Link>
          </div>
          <div className="flow-root">
            <ul role="list" className="-my-5 divide-y divide-slate-200">
              {loading ? (
                <li className="py-4 text-sm text-slate-500 text-center">Carregando...</li>
              ) : proximasConsultas.length === 0 ? (
                <li className="py-4 text-sm text-slate-500 text-center">Nenhuma consulta agendada.</li>
              ) : proximasConsultas.map((consulta) => (
                <li key={consulta.id} className="py-4">
                  <div className="flex items-center space-x-4">
                    <div className="flex-shrink-0">
                      <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-medium uppercase">
                        {consulta.pacientes?.nome?.charAt(0) || '?'}
                      </div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-900">
                        {consulta.pacientes?.nome || 'Paciente não encontrado'}
                      </p>
                      <p className="truncate text-sm text-slate-500">
                        {consulta.tipo_atendimento} com {consulta.profissionais?.nome || 'Profissional'}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="text-sm font-medium text-slate-900">
                        {formatarData(consulta.data_consulta)} às {formatarHorario(consulta.horario_inicio)}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ring-1 ring-inset ${
                          consulta.status === "Realizada"
                            ? "bg-emerald-50 text-emerald-700 ring-emerald-600/20"
                            : consulta.status === "Agendada"
                              ? "bg-blue-50 text-blue-700 ring-blue-600/20"
                              : "bg-red-50 text-red-700 ring-red-600/20"
                        }`}
                      >
                        {consulta.status}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
