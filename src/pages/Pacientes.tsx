import React, { useState, useEffect, useMemo } from "react";
import { supabase } from "@/lib/supabase";
import { Plus, Search, MoreVertical, Edit2 } from "lucide-react";
import { NovoPacienteModal } from "@/components/pacientes/NovoPacienteModal";
import { EditarPacienteModal } from "@/components/pacientes/EditarPacienteModal";

export function Pacientes() {
  const [pacientes, setPacientes] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedPaciente, setSelectedPaciente] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchPacientes = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("pacientes")
      .select("*")
      .order("nome");
      
    if (error) {
      console.error("Erro ao buscar pacientes:", error);
    } else {
      setPacientes(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchPacientes();
  }, []);

  const handleEditClick = (paciente: any) => {
    setSelectedPaciente(paciente);
    setIsEditModalOpen(true);
  };

  const filteredPacientes = useMemo(() => {
    if (!searchTerm) return pacientes;
    
    const lowerSearchTerm = searchTerm.toLowerCase();
    return pacientes.filter((paciente) => {
      return (
        paciente.nome?.toLowerCase().includes(lowerSearchTerm) ||
        paciente.cpf?.toLowerCase().includes(lowerSearchTerm) ||
        paciente.email?.toLowerCase().includes(lowerSearchTerm)
      );
    });
  }, [pacientes, searchTerm]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Pacientes
        </h1>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center justify-center rounded-md bg-teal-600 px-3 py-2 text-sm font-semibold text-white hover:bg-teal-500"
        >
          <Plus className="h-4 w-4 mr-2" />
          Novo Paciente
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <div className="relative max-w-sm w-full">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <Search className="h-4 w-4 text-slate-400" />
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
              className="block w-full rounded-md border-0 py-1.5 pl-10 text-slate-900 ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-teal-600 sm:text-sm sm:leading-6"
              placeholder="Buscar por nome, CPF ou email..."
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th
                  scope="col"
                  className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-slate-900 sm:pl-6"
                >
                  Nome
                </th>
                <th
                  scope="col"
                  className="px-3 py-3.5 text-left text-sm font-semibold text-slate-900"
                >
                  CPF
                </th>
                <th
                  scope="col"
                  className="px-3 py-3.5 text-left text-sm font-semibold text-slate-900"
                >
                  Contato
                </th>
                <th
                  scope="col"
                  className="px-3 py-3.5 text-left text-sm font-semibold text-slate-900"
                >
                  Data Nasc.
                </th>
                <th
                  scope="col"
                  className="px-3 py-3.5 text-left text-sm font-semibold text-slate-900"
                >
                  Status
                </th>
                <th scope="col" className="relative py-3.5 pl-3 pr-4 sm:pr-6">
                  <span className="sr-only">Ações</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-slate-500">Carregando pacientes...</td>
                </tr>
              ) : filteredPacientes.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-slate-500">Nenhum paciente encontrado.</td>
                </tr>
              ) : (
                filteredPacientes.map((paciente) => (
                  <tr
                    key={paciente.id}
                    className="hover:bg-slate-50 transition-colors"
                  >
                    <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-slate-900 sm:pl-6">
                      {paciente.nome}
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-sm text-slate-500">
                      {paciente.cpf || "-"}
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-sm text-slate-500">
                      <div>{paciente.telefone || "-"}</div>
                      <div className="text-xs text-slate-400">
                        {paciente.email || "-"}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-sm text-slate-500">
                      {paciente.data_nascimento ? new Date(paciente.data_nascimento).toLocaleDateString("pt-BR", { timeZone: 'UTC' }) : "-"}
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-sm text-slate-500">
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ring-1 ring-inset ${
                          paciente.status === "Ativo"
                            ? "bg-emerald-50 text-emerald-700 ring-emerald-600/20"
                            : "bg-slate-50 text-slate-600 ring-slate-500/10"
                        }`}
                      >
                        {paciente.status}
                      </span>
                    </td>
                    <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                      <button 
                        onClick={() => handleEditClick(paciente)}
                        className="text-slate-400 hover:text-teal-600 transition-colors"
                        title="Editar paciente"
                      >
                        <Edit2 className="h-5 w-5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <NovoPacienteModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={fetchPacientes} 
      />

      <EditarPacienteModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSave={fetchPacientes}
        paciente={selectedPaciente}
      />
    </div>
  );
}
