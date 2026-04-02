import { Route, Routes } from "react-router-dom";

import { Layout } from "@/components/Layout";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Alerts } from "@/pages/Alerts";
import { Cases } from "@/pages/Cases";
import { Dashboard } from "@/pages/Dashboard";
import { Landing } from "@/pages/Landing";
import { Login } from "@/pages/Login";
import { Register } from "@/pages/Register";
import { ScoreTransaction } from "@/pages/ScoreTransaction";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/app"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="score" element={<ScoreTransaction />} />
        <Route path="alerts" element={<Alerts />} />
        <Route path="cases" element={<Cases />} />
      </Route>
    </Routes>
  );
}
