import React, { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Layout } from "./components/layout/Layout";
import { Dashboard } from "./pages/Dashboard";
import { Agenda } from "./pages/Agenda";
import { Pacientes } from "./pages/Pacientes";
import { Profissionais } from "./pages/Profissionais";
import { Financeiro } from "./pages/Financeiro";
import { IAAssistente } from "./pages/IAAssistente";
import { Login } from "./pages/Login";
import { AuthProvider, useAuth } from "./lib/AuthContext";
import "./index.css";

// Placeholder components for unimplemented routes
const Placeholder = ({ title }: { title: string }) => (
  <div className="flex h-full items-center justify-center">
    <div className="text-center">
      <h2 className="text-2xl font-bold text-slate-900">{title}</h2>
      <p className="mt-2 text-slate-500">Módulo em desenvolvimento.</p>
    </div>
  </div>
);

// Protected Route wrapper
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { session } = useAuth();
  
  if (!session) {
    return <Navigate to="/login" replace />;
  }
  
  return <>{children}</>;
};

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="agenda" element={<Agenda />} />
            <Route path="pacientes" element={<Pacientes />} />
            <Route path="profissionais" element={<Profissionais />} />
            <Route path="financeiro" element={<Financeiro />} />
            <Route
              path="teleconsulta"
              element={<Placeholder title="Teleconsulta" />}
            />
            <Route
              path="prontuarios"
              element={<Placeholder title="Prontuários Eletrônicos" />}
            />
            <Route
              path="crm"
              element={<Placeholder title="CRM de Pacientes" />}
            />
            <Route path="ia-assistente" element={<IAAssistente />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  </StrictMode>,
);
