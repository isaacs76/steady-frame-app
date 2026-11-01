import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import AppLayout from "./components/AppLayout";
import Dashboard from "./pages/Dashboard";
import DailyCheck from "./pages/DailyCheck";
import Nutrition from "./pages/Nutrition";
import Progression from "./pages/Progression";
import Profile from "./pages/Profile";
import Calories from "./pages/Calories";
import Auth from "./pages/Auth";
import ResetPassword from "./pages/ResetPassword";
import CoachAdmin from "./pages/CoachAdmin";
import Onboarding from "./pages/Onboarding";
import SessionStatus from "./pages/SessionStatus";
import Premium from "./pages/Premium";
import Coaching from "./pages/Coaching";
import ProtectedRoute from "./components/ProtectedRoute";
import SosHome from "./pages/sos/SosHome";
import SosCategory from "./pages/sos/SosCategory";
import SosItem from "./pages/sos/SosItem";
import SosPaywall from "./pages/sos/SosPaywall";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/onboarding" element={<ProtectedRoute><Onboarding /></ProtectedRoute>} />
          <Route path="/premium" element={<ProtectedRoute><Premium /></ProtectedRoute>} />
          <Route path="/coaching" element={<ProtectedRoute><Coaching /></ProtectedRoute>} />
          <Route path="/sos" element={<ProtectedRoute><SosHome /></ProtectedRoute>} />
          <Route path="/sos/paywall" element={<ProtectedRoute><SosPaywall /></ProtectedRoute>} />
          <Route path="/sos/item/:id" element={<ProtectedRoute><SosItem /></ProtectedRoute>} />
          <Route path="/sos/:slug" element={<ProtectedRoute><SosCategory /></ProtectedRoute>} />
          <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/check" element={<DailyCheck />} />
            <Route path="/nutrition" element={<Nutrition />} />
            <Route path="/calories" element={<Calories />} />
            <Route path="/progression" element={<Progression />} />
            <Route path="/profil" element={<Profile />} />
            <Route path="/session" element={<SessionStatus />} />
            <Route path="/coach" element={<CoachAdmin />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
