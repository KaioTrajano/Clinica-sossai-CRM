import React, { useState, useEffect } from "react";
import { X, Plus, Trash2 } from "lucide-react";
import { supabase } from "@/lib/supabase";

type EditarProfissionalModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  profissional: any;
};

type TabType = "pessoal" | "profissional" | "financeiro" | "locais";

export function EditarProfissionalModal({ isOpen, onClose, onSave, profissional }: EditarProfissionalModalProps) {
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>("pessoal");
  const [formData, setFormData] = useState({
    nome: "",
    cpf: "",
    telefone: "",
    email: "",
    endereco: "",
    tipo: "",
    crm: "",
    crp: "",
    rqe: "",
    modelo_remuneracao: "",
    valor_remuneracao: "",
    chave_pix: "",
    banco: "",
    agencia: "",
    conta: "",
    locais: [] as { local: string; endereco: string }[],
    status: "Ativo",
  });

  useEffect(() => {
    if (isOpen && profissional) {
      setFormData({
        nome: profissional.nome || "",
        cpf: profissional.cpf || "",
        telefone: profissional.telefone || "",
        email: profissional.email || "",
        endereco: profissional.endereco || "",
        tipo: profissional.tipo || "",
        crm: profissional.crm || "",
        crp: profissional.crp || "",
        rqe: profissional.rqe || "",
        modelo_remuneracao: profissional.modelo_remuneracao || "Valor Fixo Mensal",
        valor_remuneracao: profissional.valor_remuneracao || "",
        chave_pix: profissional.chave_pix || "",
        banco: profissional.banco || "",
        agencia: profissional.agencia || "",
        conta: profissional.conta || "",
        locais: profissional.locais || [],
        status: profissional.status || "Ativo",
      });
      setActiveTab("pessoal");
    }
  }, [isOpen, profissional]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleLocalChange = (index: number, field: "local" | "endereco", value: string) => {
    const newLocais = [...formData.locais];
    newLocais[index][field] = value;
    setFormData((prev) => ({ ...prev, locais: newLocais }));
  };

  const addLocal = () => {
    setFormData((prev) => ({
      ...prev,
      locais: [...prev.locais, { local: "", endereco: "" }],
    }));
  };

  const removeLocal = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      locais: prev.locais.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase
        .from("profissionais")
        .update({
          nome: formData.nome,
          cpf: formData.cpf,
          telefone: formData.telefone,
          email: formData.email,
          endereco: formData.endereco,
          tipo: formData.tipo,
          crm: formData.crm,
          crp: formData.crp,
          rqe: formData.rqe,
          modelo_remuneracao: formData.modelo_remuneracao,
          valor_remuneracao: formData.valor_remuneracao ? Number(formData.valor_remuneracao) : null,
          chave_pix: formData.chave_pix,
          banco: formData.banco,
          agencia: formData.agencia,
          conta: formData.conta,
          locais: formData.locais,
          status: formData.status,
        })
        .eq("id", profissional.id);

      if (error) throw error;
      onSave();
      onClose();
    } catch (error: any) {
      console.error("Erro ao atualizar profissional:", error);
      alert(`Erro ao atualizar profissional: ${error.message || "Verifique os dados."}`);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const tabs = [
    { id: "pessoal", label: "Pessoal" },
    { id: "profissional", label: "Profissional" },
    { id: "financeiro", label: "Financeiro" },
    { id: "locais", label: "Locais" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 sm:p-0">
      <div className="relative w-full max-w-2xl rounded-xl bg-white shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 className="text-xl font-bold text-slate-900">Editar Profissional</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-500">
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Tabs */}
        <div className="bg-slate-50 px-6 py-2 border-b border-slate-200">
          <div className="flex space-x-1 bg-slate-200/50 p-1 rounded-lg">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabType)}
                className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
                  activeTab === tab.id
                    ? "bg-white text-slate-900 shadow-sm ring-1 ring-slate-200"
                    : "text-slate-500 hover:text-slate-700 hover:bg-slate-200/50"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="min-h-[320px]">
            {activeTab === "pessoal" && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700">Nome Completo *</label>
                  <input
                    type="text"
                    name="nome"
                    required
                    value={formData.nome}
                    onChange={handleChange}
                    className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 sm:text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700">CPF</label>
                    <input
                      type="text"
                      name="cpf"
                      value={formData.cpf}
                      onChange={handleChange}
                      className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 sm:text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">Telefone</label>
                    <input
                      type="text"
                      name="telefone"
                      value={formData.telefone}
                      onChange={handleChange}
                      className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 sm:text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 sm:text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Endereço</label>
                  <input
                    type="text"
                    name="endereco"
                    value={formData.endereco}
                    onChange={handleChange}
                    className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 sm:text-sm"
                  />
                </div>
              </div>
            )}

            {activeTab === "profissional" && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700">Tipo *</label>
                  <select
                    name="tipo"
                    required
                    value={formData.tipo}
                    onChange={handleChange}
                    className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 sm:text-sm"
                  >
                    <option value="">Selecione...</option>
                    <option value="Psicólogo">Psicólogo</option>
                    <option value="Psiquiatra">Psiquiatra</option>
                    <option value="Neuropsicólogo">Neuropsicólogo</option>
                    <option value="Fonoaudiólogo">Fonoaudiólogo</option>
                    <option value="Outro">Outro</option>
                  </select>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700">CRP</label>
                    <input
                      type="text"
                      name="crp"
                      value={formData.crp}
                      onChange={handleChange}
                      className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 sm:text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">CRM</label>
                    <input
                      type="text"
                      name="crm"
                      value={formData.crm}
                      onChange={handleChange}
                      className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 sm:text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">RQE</label>
                    <input
                      type="text"
                      name="rqe"
                      value={formData.rqe}
                      onChange={handleChange}
                      className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 sm:text-sm"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === "financeiro" && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700">Modelo de Remuneração</label>
                  <select
                    name="modelo_remuneracao"
                    value={formData.modelo_remuneracao}
                    onChange={handleChange}
                    className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 sm:text-sm"
                  >
                    <option value="Valor Fixo Mensal">Valor Fixo Mensal</option>
                    <option value="Porcentagem por Atendimento">Porcentagem por Atendimento</option>
                    <option value="Valor Fixo por Atendimento">Valor Fixo por Atendimento</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Valor (R$)</label>
                  <input
                    type="number"
                    name="valor_remuneracao"
                    value={formData.valor_remuneracao}
                    onChange={handleChange}
                    className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 sm:text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Chave PIX</label>
                  <input
                    type="text"
                    name="chave_pix"
                    value={formData.chave_pix}
                    onChange={handleChange}
                    className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 sm:text-sm"
                  />
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700">Banco</label>
                    <input
                      type="text"
                      name="banco"
                      value={formData.banco}
                      onChange={handleChange}
                      className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 sm:text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">Agência</label>
                    <input
                      type="text"
                      name="agencia"
                      value={formData.agencia}
                      onChange={handleChange}
                      className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 sm:text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">Conta</label>
                    <input
                      type="text"
                      name="conta"
                      value={formData.conta}
                      onChange={handleChange}
                      className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 sm:text-sm"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === "locais" && (
              <div className="space-y-4">
                {formData.locais.map((local, index) => (
                  <div key={index} className="p-4 bg-slate-50 rounded-lg border border-slate-200 relative">
                    <button
                      type="button"
                      onClick={() => removeLocal(index)}
                      className="absolute top-2 right-2 text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-slate-700">Local {index + 1}</span>
                      </div>
                      <select
                        value={local.local}
                        onChange={(e) => handleLocalChange(index, "local", e.target.value)}
                        className="block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 sm:text-sm"
                      >
                        <option value="">Selecione o local...</option>
                        <option value="Cowork da Clínica">Cowork da Clínica</option>
                        <option value="Consultório Próprio">Consultório Próprio</option>
                        <option value="Home Office">Home Office</option>
                      </select>
                      <input
                        type="text"
                        placeholder="Endereço"
                        value={local.endereco}
                        onChange={(e) => handleLocalChange(index, "endereco", e.target.value)}
                        className="block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 sm:text-sm"
                      />
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addLocal}
                  className="w-full flex items-center justify-center py-2 border-2 border-dashed border-slate-300 rounded-lg text-slate-500 hover:text-slate-700 hover:border-slate-400 transition-all"
                >
                  <Plus className="h-5 w-5 mr-2" />
                  Adicionar Local
                </button>
              </div>
            )}
          </div>

          <div className="mt-8 flex justify-end gap-3 border-t border-slate-200 pt-6">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-slate-300 bg-white px-6 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex justify-center rounded-md border border-transparent bg-slate-900 px-8 py-2 text-sm font-medium text-white hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2 disabled:opacity-50"
            >
              {loading ? "Salvando..." : "Salvar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
