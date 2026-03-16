import { BrainCircuit, Sparkles, Send } from "lucide-react";

export function IAAssistente() {
  return (
    <div className="h-full flex flex-col space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          IA Assistente Operacional
        </h1>
      </div>

      <div className="flex-1 flex flex-col bg-white rounded-xl border border-slate-200 overflow-hidden">
        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50">
          {/* Welcome Message */}
          <div className="flex gap-4">
            <div className="flex-shrink-0 h-10 w-10 rounded-full bg-teal-100 flex items-center justify-center">
              <BrainCircuit className="h-6 w-6 text-teal-600" />
            </div>
            <div className="flex-1 bg-white rounded-2xl rounded-tl-none border border-slate-200 p-4 max-w-3xl">
              <p className="text-slate-800">
                Olá! Sou a assistente inteligente da Clínica Sossai. Como posso
                ajudar na gestão hoje?
              </p>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button className="text-left px-4 py-2 text-sm text-teal-700 bg-teal-50 rounded-lg hover:bg-teal-100 transition-colors">
                  "Alterar horário do paciente Caio dia 15/03 para 16h"
                </button>
                <button className="text-left px-4 py-2 text-sm text-teal-700 bg-teal-50 rounded-lg hover:bg-teal-100 transition-colors">
                  "Marcar falta da paciente Fernanda hoje"
                </button>
                <button className="text-left px-4 py-2 text-sm text-teal-700 bg-teal-50 rounded-lg hover:bg-teal-100 transition-colors">
                  "Quantas sessões Luiz fez esse mês?"
                </button>
                <button className="text-left px-4 py-2 text-sm text-teal-700 bg-teal-50 rounded-lg hover:bg-teal-100 transition-colors">
                  "Quais pagamentos estão em aberto?"
                </button>
              </div>
            </div>
          </div>

          {/* Example User Message */}
          <div className="flex gap-4 flex-row-reverse">
            <div className="flex-shrink-0 h-10 w-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold">
              CS
            </div>
            <div className="flex-1 bg-teal-600 text-white rounded-2xl rounded-tr-none p-4 max-w-2xl">
              <p>Quais pagamentos estão em aberto esta semana?</p>
            </div>
          </div>

          {/* Example AI Response */}
          <div className="flex gap-4">
            <div className="flex-shrink-0 h-10 w-10 rounded-full bg-teal-100 flex items-center justify-center">
              <Sparkles className="h-5 w-5 text-teal-600" />
            </div>
            <div className="flex-1 bg-white rounded-2xl rounded-tl-none border border-slate-200 p-4 max-w-3xl">
              <p className="text-slate-800 mb-3">
                Encontrei 3 pagamentos em aberto para esta semana:
              </p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li className="flex justify-between items-center p-2 bg-slate-50 rounded border border-slate-100">
                  <span>Carlos Eduardo Souza (Psiquiatria)</span>
                  <span className="font-medium text-red-600">R$ 400,00</span>
                </li>
                <li className="flex justify-between items-center p-2 bg-slate-50 rounded border border-slate-100">
                  <span>Mariana Oliveira (Terapia)</span>
                  <span className="font-medium text-red-600">R$ 250,00</span>
                </li>
                <li className="flex justify-between items-center p-2 bg-slate-50 rounded border border-slate-100">
                  <span>João Pedro Santos (Neuropsicologia)</span>
                  <span className="font-medium text-red-600">R$ 300,00</span>
                </li>
              </ul>
              <p className="text-slate-800 mt-3 text-sm">
                Deseja que eu envie lembretes de cobrança via WhatsApp para
                estes pacientes?
              </p>
              <div className="mt-3 flex gap-2">
                <button className="px-3 py-1.5 text-sm font-medium text-white bg-teal-600 rounded-md hover:bg-teal-700">
                  Sim, enviar lembretes
                </button>
                <button className="px-3 py-1.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50">
                  Não, obrigado
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white border-t border-slate-200">
          <div className="relative flex items-center">
            <input
              type="text"
              placeholder="Digite um comando para a IA..."
              className="w-full rounded-full border-0 py-3 pl-6 pr-14 text-slate-900 ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-teal-600 sm:text-sm sm:leading-6"
            />
            <button className="absolute right-2 p-2 rounded-full bg-teal-600 text-white hover:bg-teal-500 transition-colors">
              <Send className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-2 text-center">
            <span className="text-xs text-slate-400 flex items-center justify-center gap-1">
              <Sparkles className="h-3 w-3" />
              IA Analítica Avançada ativada
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
