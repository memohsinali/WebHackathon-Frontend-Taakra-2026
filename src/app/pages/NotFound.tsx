import { Link } from "react-router";
import { Home, Search, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-950 via-blue-900 to-blue-800 flex items-center justify-center p-4">
      <div className="text-center">
        <div className="mb-8">
          <h1 className="text-9xl font-bold text-white mb-4">404</h1>
          <div className="text-6xl mb-6">🔍</div>
          <h2 className="text-3xl font-bold text-white mb-2">Page Not Found</h2>
          <p className="text-blue-200 text-lg max-w-md mx-auto">
            Oops! The page you're looking for seems to have wandered off. Let's get you back on track.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/"
            className="flex items-center justify-center space-x-2 px-6 py-3 bg-white text-blue-900 rounded-lg hover:bg-blue-50 transition-all font-semibold shadow-xl hover:shadow-2xl"
          >
            <Home className="w-5 h-5" />
            <span>Back to Home</span>
          </Link>
          <Link
            to="/competitions"
            className="flex items-center justify-center space-x-2 px-6 py-3 bg-white/10 backdrop-blur-sm border-2 border-white/20 text-white rounded-lg hover:bg-white/20 transition-all font-semibold"
          >
            <Search className="w-5 h-5" />
            <span>Browse Competitions</span>
          </Link>
        </div>

        <div className="mt-12">
          <button
            onClick={() => window.history.back()}
            className="flex items-center space-x-2 text-blue-200 hover:text-white transition-colors mx-auto"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Go back to previous page</span>
          </button>
        </div>
      </div>
    </div>
  );
}
