import React, { useState, useRef, useEffect } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import listPlugin from "@fullcalendar/list";
import ptBrLocale from "@fullcalendar/core/locales/pt-br";
import { Plus, Filter, MapPin, Video, User } from "lucide-react";
import { NovaConsultaModal } from "@/components/agenda/NovaConsultaModal";
import { EditarConsultaModal } from "@/components/agenda/EditarConsultaModal";
import { supabase } from "@/lib/supabase";

export function Agenda() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedConsultaId, setSelectedConsultaId] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [events, setEvents] = useState<any[]>([]);
  const [profissionais, setProfissionais] = useState<any[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [filterProfissional, setFilterProfissional] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const calendarRef = useRef<FullCalendar>(null);

  const fetchProfissionais = async () => {
    const { data } = await supabase.from("profissionais").select("id, nome").order("nome");
    if (data) setProfissionais(data);
  };

  const fetchConsultas = async () => {
    let query = supabase
      .from("consultas")
      .select(`
        id,
        data_consulta,
        horario_inicio,
        horario_fim,
        status,
        tipo_atendimento,
        modalidade,
        profissional_id,
        pacientes ( nome ),
        profissionais ( nome ),
        transacoes_financeiras ( status, valor )
      `);

    if (filterProfissional) {
      query = query.eq("profissional_id", filterProfissional);
    }
    if (filterStatus) {
      query = query.eq("status", filterStatus);
    }

    const { data, error } = await query;

    if (error) {
      console.error("Erro ao buscar consultas:", error);
      return;
    }

    if (data) {
      const formattedEvents = data.map((consulta: any) => {
        const startDateTime = `${consulta.data_consulta}T${consulta.horario_inicio}`;
        const endDateTime = consulta.horario_fim ? `${consulta.data_consulta}T${consulta.horario_fim}` : undefined;
        
        let color = "#3b82f6"; // blue (Agendada)
        if (consulta.status === "Realizada") color = "#10b981"; // green
        if (consulta.status === "Falta" || consulta.status === "Cancelada") color = "#ef4444"; // red

        const transacao = consulta.transacoes_financeiras?.[0];

        return {
          id: consulta.id,
          title: `${consulta.pacientes?.nome} (${consulta.profissionais?.nome})`,
          start: startDateTime,
          end: endDateTime,
          backgroundColor: color,
          borderColor: color,
          extendedProps: {
            status: consulta.status,
            tipo: consulta.tipo_atendimento,
            pacienteNome: consulta.pacientes?.nome,
            profissionalNome: consulta.profissionais?.nome,
            modalidade: consulta.modalidade,
            statusPagamento: transacao?.status || "Pendente",
            valor: transacao?.valor || 0
          }
        };
      });
      setEvents(formattedEvents);
    }
  };

  useEffect(() => {
    fetchProfissionais();
  }, []);

  useEffect(() => {
    fetchConsultas();
  }, [filterProfissional, filterStatus]);

  const handleDateClick = (arg: any) => {
    setSelectedDate(arg.date);
    setIsModalOpen(true);
  };

  const handleEventClick = (arg: any) => {
    setSelectedConsultaId(arg.event.id);
    setIsEditModalOpen(true);
  };

  const handleCustomViewChange = (viewName: string) => {
    if (calendarRef.current) {
      calendarRef.current.getApi().changeView(viewName);
    }
  };

  const renderEventContent = (eventInfo: any) => {
    const { event, view } = eventInfo;
    const { extendedProps } = event;

    if (view.type.startsWith('list')) {
      const startTime = eventInfo.timeText.split(' - ')[0] || event.start?.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
      const endTime = event.end ? event.end.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '';

      return (
        <div className="flex items-center justify-between w-full px-4 py-3">
          <div className="flex items-center gap-6">
            <div className="flex flex-col items-center justify-center min-w-[60px]">
              <span className="text-base font-bold text-slate-900">{startTime}</span>
              {endTime && <span className="text-xs text-slate-400 mt-0.5">{endTime}</span>}
            </div>
            
            <div className="flex flex-col">
              <span className="text-base font-semibold text-slate-900">{extendedProps.pacienteNome || event.title.split(' (')[0]}</span>
              <div className="flex items-center text-sm text-slate-500 mt-1">
                <User className="w-3.5 h-3.5 mr-1.5" />
                <span>{extendedProps.profissionalNome || event.title.split('(')[1]?.replace(')', '')} • {extendedProps.tipo}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {extendedProps.modalidade === 'Online' ? (
              <Video className="w-4 h-4 text-slate-400" />
            ) : (
              <MapPin className="w-4 h-4 text-slate-400" />
            )}

            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
              extendedProps.status === 'Realizada' ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20' :
              extendedProps.status === 'Agendada' ? 'bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/20' :
              'bg-red-50 text-red-700 ring-1 ring-inset ring-red-600/20'
            }`}>
              {extendedProps.status}
            </span>

            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
              extendedProps.statusPagamento === 'Pago' ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20' :
              extendedProps.statusPagamento === 'Pendente' ? 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20' :
              'bg-red-50 text-red-700 ring-1 ring-inset ring-red-600/20'
            }`}>
              {extendedProps.statusPagamento}
            </span>

            <span className="text-sm font-medium text-slate-900 min-w-[70px] text-right">
              R$ {extendedProps.valor?.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) || '0,00'}
            </span>
          </div>
        </div>
      );
    }

    // Default rendering for other views (timeGrid, dayGrid)
    return (
      <div className="p-1 overflow-hidden h-full flex flex-col">
        <div className="font-semibold text-xs truncate">{eventInfo.timeText}</div>
        <div className="text-xs truncate font-medium mt-0.5">{event.title}</div>
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Agenda Clínica
        </h1>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className={`inline-flex items-center justify-center rounded-md px-3 py-2 text-sm font-semibold ring-1 ring-inset ${showFilters ? 'bg-slate-100 text-slate-900 ring-slate-400' : 'bg-white text-slate-900 ring-slate-300 hover:bg-slate-50'}`}
          >
            <Filter className="h-4 w-4 mr-2" />
            Filtros
          </button>
          <button 
            onClick={() => {
              setSelectedDate(new Date());
              setIsModalOpen(true);
            }}
            className="inline-flex items-center justify-center rounded-md bg-teal-600 px-3 py-2 text-sm font-semibold text-white hover:bg-teal-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
          >
            <Plus className="h-4 w-4 mr-2" />
            Nova Consulta
          </button>
        </div>
      </div>

      {showFilters && (
        <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-wrap gap-4 items-end">
          <div className="w-full sm:w-64">
            <label className="block text-sm font-medium text-slate-700 mb-1">Profissional</label>
            <select
              value={filterProfissional}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setFilterProfissional(e.target.value)}
              className="block w-full rounded-md border-0 py-1.5 pl-3 pr-10 text-slate-900 ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-inset focus:ring-teal-600 sm:text-sm sm:leading-6"
            >
              <option value="">Todos os profissionais</option>
              {profissionais.map((p) => (
                <option key={p.id} value={p.id}>{p.nome}</option>
              ))}
            </select>
          </div>
          <div className="w-full sm:w-48">
            <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
            <select
              value={filterStatus}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setFilterStatus(e.target.value)}
              className="block w-full rounded-md border-0 py-1.5 pl-3 pr-10 text-slate-900 ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-inset focus:ring-teal-600 sm:text-sm sm:leading-6"
            >
              <option value="">Todos os status</option>
              <option value="Agendada">Agendada</option>
              <option value="Realizada">Realizada</option>
              <option value="Falta">Falta</option>
              <option value="Cancelada">Cancelada</option>
            </select>
          </div>
          <button
            onClick={() => {
              setFilterProfissional("");
              setFilterStatus("");
            }}
            className="text-sm text-slate-500 hover:text-slate-700 underline"
          >
            Limpar filtros
          </button>
        </div>
      )}

      <div className="flex flex-1 flex-col bg-white rounded-xl border border-slate-200 overflow-hidden p-4">
        <div className="h-full w-full calendar-container">
          <style>{`
            .fc-toolbar-title {
              font-size: 1.25rem !important;
              font-weight: 600 !important;
              color: #0f172a !important;
            }
            .fc-button-primary {
              background-color: #ffffff !important;
              color: #334155 !important;
              border-color: #cbd5e1 !important;
              text-transform: capitalize !important;
            }
            .fc-button-primary:hover {
              background-color: #f8fafc !important;
            }
            .fc-button-active {
              background-color: #f1f5f9 !important;
              color: #0f172a !important;
              font-weight: 600 !important;
            }
            .fc-event {
              border-radius: 4px;
              padding: 2px 4px;
              font-size: 0.75rem;
              border: none;
            }
            .fc-timegrid-slot {
              height: 3em !important;
            }
            /* Custom List View Styles */
            .fc-list {
              border: none !important;
              background-color: #f8fafc !important;
              border-radius: 8px;
              padding: 16px;
            }
            .fc-list-table {
              border-collapse: separate !important;
              border-spacing: 0 12px !important;
            }
            .fc-list-day th {
              background: transparent !important;
              border: none !important;
              padding: 16px 0 4px 0 !important;
            }
            .fc-list-day-cushion {
              background: transparent !important;
              padding: 0 !important;
              color: #64748b !important;
              font-weight: 600 !important;
              font-size: 0.875rem !important;
            }
            .fc-list-event {
              background-color: #ffffff !important;
              box-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1) !important;
              transition: all 0.2s !important;
              cursor: pointer !important;
            }
            .fc-list-event:hover {
              box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1) !important;
              transform: translateY(-1px);
            }
            .fc-list-event td {
              border: 1px solid #f1f5f9 !important;
              border-width: 1px 0 !important;
              padding: 0 16px !important;
            }
            .fc-list-event td:first-child {
              border-left-width: 1px !important;
              border-top-left-radius: 8px !important;
              border-bottom-left-radius: 8px !important;
            }
            .fc-list-event td:last-child {
              border-right-width: 1px !important;
              border-top-right-radius: 8px !important;
              border-bottom-right-radius: 8px !important;
            }
            .fc-list-event-time, .fc-list-event-graphic {
              display: none !important;
            }
            .fc-list-event-title {
              padding: 0 !important;
            }
            .fc-list-event-title a {
              color: inherit !important;
              text-decoration: none !important;
              cursor: pointer !important;
            }
            .fc-list-empty {
              background-color: transparent !important;
            }
          `}</style>
          <FullCalendar
            ref={calendarRef}
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin, listPlugin]}
            initialView="timeGridWeek"
            headerToolbar={{
              left: "prev,next today",
              center: "title",
              right: "timeGridDay,timeGridWeek,dayGridMonth,listWeek"
            }}
            locales={[ptBrLocale]}
            locale="pt-br"
            events={events}
            eventContent={renderEventContent}
            dateClick={handleDateClick}
            eventClick={handleEventClick}
            slotMinTime="07:00:00"
            slotMaxTime="22:00:00"
            allDaySlot={false}
            height="100%"
            selectable={true}
            selectMirror={true}
            nowIndicator={true}
          />
        </div>
      </div>

      <NovaConsultaModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={fetchConsultas}
        initialDate={selectedDate}
      />

      <EditarConsultaModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedConsultaId(null);
        }}
        onSave={fetchConsultas}
        consultaId={selectedConsultaId}
      />
    </div>
  );
}
