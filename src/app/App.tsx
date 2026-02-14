import { RouterProvider } from "react-router";
import { router } from "./routes";
import { Toaster } from "./components/ui/sonner";
import FloatingChatWidget from "./components/FloatingChatWidget";
import { AuthProvider } from "./contexts/AuthContext";

export default function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
      <FloatingChatWidget />
      <Toaster />
    </AuthProvider>
  );
}