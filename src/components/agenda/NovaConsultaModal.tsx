import React, { useState, useEffect } from "react";
import { X } from "lucide-react";
import { supabase } from "@/lib/supabase";

type NovaConsultaModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  initialDate?: Date;
};

export function NovaConsultaModal({ isOpen, onClose, onSave, initialDate }: NovaConsultaModalProps) {
  const [pacientes, setPacientes] = useState<any[]>([]);
  const [profissionais, setProfissionais] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    paciente_id: "",
    profissional_id: "",
    data_consulta: initialDate ? initialDate.toISOString().split("T")[0] : "",
    horario_inicio: "",
    horario_fim: "",
    tipo_atendimento: "Terapia",
    modalidade: "Presencial",
    status: "Agendada",
    status_pagamento: "Pendente",
    valor: "",
    valor_recebido: "",
    forma_pagamento: "",
    local_atendimento: "",
    observacoes: "",
  });

  useEffect(() => {
    if (isOpen) {
      fetchPacientesEProfissionais();
      setFormData({
        paciente_id: "",
        profissional_id: "",
        data_consulta: initialDate ? initialDate.toISOString().split("T")[0] : "",
        horario_inicio: initialDate ? initialDate.toTimeString().slice(0, 5) : "",
        horario_fim: "",
        tipo_atendimento: "Terapia",
        modalidade: "Presencial",
        status: "Agendada",
        status_pagamento: "Pendente",
        valor: "",
        valor_recebido: "",
        forma_pagamento: "",
        local_atendimento: "",
        observacoes: "",
      });
    }
  }, [isOpen, initialDate]);

  const fetchPacientesEProfissionais = async () => {
    const { data: pData } = await supabase.from("pacientes").select("id, nome").order("nome");
    const { data: profData } = await supabase.from("profissionais").select("id, nome").order("nome");
    
    if (pData) setPacientes(pData);
    if (profData) setProfissionais(profData);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // 1. Insert Consulta
      const { data: consultaData, error: consultaError } = await supabase
        .from("consultas")
        .insert([{
          paciente_id: formData.paciente_id,
          profissional_id: formData.profissional_id,
          data_consulta: formData.data_consulta,
          horario_inicio: formData.horario_inicio,
          horario_fim: formData.horario_fim || null,
          tipo_atendimento: formData.tipo_atendimento,
          modalidade: formData.modalidade,
          local_atendimento: formData.local_atendimento,
          status: formData.status,
          // Note: observacoes is not in the original schema, we might need to add it or use motivo_cancelamento
          motivo_cancelamento: formData.observacoes // Using this field temporarily or we can alter the table
        }])
        .select()
        .single();

      if (consultaError) throw consultaError;

      // 2. Insert Transacao Financeira if there's a value
      if (formData.valor && Number(formData.valor) > 0) {
        const { error: transacaoError } = await supabase
          .from("transacoes_financeiras")
          .insert([{
            consulta_id: consultaData.id,
            paciente_id: formData.paciente_id,
            profissional_id: formData.profissional_id,
            tipo_transacao: "Receita",
            descricao: `Consulta - ${formData.tipo_atendimento}`,
            valor: Number(formData.valor),
            data_vencimento: formData.data_consulta,
            data_pagamento: formData.status_pagamento === "Pago" ? formData.data_consulta : null,
            forma_pagamento: formData.forma_pagamento || null,
            status: formData.status_pagamento,
          }]);
          
        if (transacaoError) throw transacaoError;
      }

      onSave();
      onClose();
    } catch (error) {
      console.error("Erro ao salvar consulta:", error);
      alert("Erro ao salvar consulta. Verifique os dados e tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 sm:p-0">
      <div className="relative w-full max-w-2xl rounded-xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-900">Nova Consulta</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-500">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
            {/* Paciente */}
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700">Paciente</label>
              <select
                name="paciente_id"
                required
                value={formData.paciente_id}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 sm:text-sm"
              >
                <option value="">Selecionar paciente</option>
                {pacientes.map(p => (
                  <option key={p.id} value={p.id}>{p.nome}</option>
                ))}
              </select>
            </div>

            {/* Profissional */}
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700">Profissional</label>
              <select
                name="profissional_id"
                required
                value={formData.profissional_id}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 sm:text-sm"
              >
                <option value="">Selecionar profissional</option>
                {profissionais.map(p => (
                  <option key={p.id} value={p.id}>{p.nome}</option>
                ))}
              </select>
            </div>

            {/* Data, Início, Fim */}
            <div className="sm:col-span-2 grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700">Data</label>
                <input
                  type="date"
                  name="data_consulta"
                  required
                  value={formData.data_consulta}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Início</label>
                <input
                  type="time"
                  name="horario_inicio"
                  required
                  value={formData.horario_inicio}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Fim</label>
                <input
                  type="time"
                  name="horario_fim"
                  value={formData.horario_fim}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 sm:text-sm"
                />
              </div>
            </div>

            {/* Tipo e Modalidade */}
            <div>
              <label className="block text-sm font-medium text-slate-700">Tipo</label>
              <select
                name="tipo_atendimento"
                value={formData.tipo_atendimento}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 sm:text-sm"
              >
                <option value="Terapia">Terapia</option>
                <option value="Psiquiatria">Psiquiatria</option>
                <option value="Avaliação">Avaliação</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Modalidade</label>
              <select
                name="modalidade"
                value={formData.modalidade}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 sm:text-sm"
              >
                <option value="Presencial">Presencial</option>
                <option value="Online">Online</option>
              </select>
            </div>

            {/* Status e Pagamento */}
            <div>
              <label className="block text-sm font-medium text-slate-700">Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 sm:text-sm"
              >
                <option value="Agendada">Agendada</option>
                <option value="Realizada">Realizada</option>
                <option value="Falta">Falta</option>
                <option value="Cancelada">Cancelada</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Pagamento</label>
              <select
                name="status_pagamento"
                value={formData.status_pagamento}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 sm:text-sm"
              >
                <option value="Pendente">Pendente</option>
                <option value="Pago">Pago</option>
              </select>
            </div>

            {/* Financeiro */}
            <div className="sm:col-span-2 grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700">Valor (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  name="valor"
                  value={formData.valor}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Recebido (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  name="valor_recebido"
                  value={formData.valor_recebido}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Forma</label>
                <select
                  name="forma_pagamento"
                  value={formData.forma_pagamento}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 sm:text-sm"
                >
                  <option value="">-</option>
                  <option value="Pix">Pix</option>
                  <option value="Cartão de Crédito">Cartão de Crédito</option>
                  <option value="Cartão de Débito">Cartão de Débito</option>
                  <option value="Dinheiro">Dinheiro</option>
                  <option value="Transferência">Transferência</option>
                </select>
              </div>
            </div>

            {/* Local */}
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700">Local</label>
              <input
                type="text"
                name="local_atendimento"
                placeholder="Local do atendimento"
                value={formData.local_atendimento}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 sm:text-sm"
              />
            </div>

            {/* Observações */}
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700">Observações</label>
              <textarea
                name="observacoes"
                rows={3}
                value={formData.observacoes}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 sm:text-sm"
              />
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex justify-center rounded-md border border-transparent bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 disabled:opacity-50"
            >
              {loading ? "Salvando..." : "Salvar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
