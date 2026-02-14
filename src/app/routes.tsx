import { createBrowserRouter } from "react-router";
import LandingPage from "./pages/LandingPage";
import Login from "./pages/Login";
import SignUp from "./pages/SignUp";
import ForgotPassword from "./pages/ForgotPassword";
import CompetitionsListing from "./pages/CompetitionsListing";
import CompetitionDetail from "./pages/CompetitionDetail";
import CalendarView from "./pages/CalendarView";
import UserDashboard from "./pages/UserDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import ChatInterface from "./pages/ChatInterface";
import AIChatbot from "./pages/AIChatbot";
import NotFound from "./pages/NotFound";
import ProtectedRoute from "./components/ProtectedRoute";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: LandingPage,
  },
  {
    path: "/login",
    Component: Login,
  },
  {
    path: "/signup",
    Component: SignUp,
  },
  {
    path: "/forgot-password",
    Component: ForgotPassword,
  },
  {
    path: "/competitions",
    Component: CompetitionsListing,
  },
  {
    path: "/competitions/:id",
    Component: CompetitionDetail,
  },
  {
    path: "/calendar",
    Component: CalendarView,
  },
  {
    path: "/dashboard",
    element: (
      <ProtectedRoute>
        <UserDashboard />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin",
    element: (
      <ProtectedRoute requiredRole="admin">
        <AdminDashboard />
      </ProtectedRoute>
    ),
  },
  {
    path: "/chat",
    element: (
      <ProtectedRoute>
        <ChatInterface />
      </ProtectedRoute>
    ),
  },
  {
    path: "/ai-chat",
    Component: AIChatbot,
  },
  {
    path: "*",
    Component: NotFound,
  },
]);
