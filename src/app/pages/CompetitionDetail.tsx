import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router";
import { Calendar, MapPin, Users, Trophy, Share2, Clock, FileText, CheckCircle, Loader } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import competitionsService, { Competition } from "../services/competitions.service";
import registrationsService from "../services/registrations.service";
import { useAuth } from "../contexts/AuthContext";

function formatDate(start: string, end: string) {
  const s = new Date(start);
  const e = new Date(end);
  if (s.toDateString() === e.toDateString())
    return s.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
  return `${s.toLocaleDateString("en-US", { month: "long", day: "numeric" })} - ${e.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}`;
}

const categoryColors: Record<string, string> = {
  Technical: "bg-blue-100 text-blue-700",
  Cultural: "bg-purple-100 text-purple-700",
  Sports: "bg-green-100 text-green-700",
  Academic: "bg-orange-100 text-orange-700",
  Workshop: "bg-pink-100 text-pink-700",
};

export default function CompetitionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [competition, setCompetition] = useState<Competition | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [registering, setRegistering] = useState(false);
  const [registered, setRegistered] = useState(false);
  const [regError, setRegError] = useState("");
  const [regSuccess, setRegSuccess] = useState("");

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    competitionsService.getById(id)
      .then((data) => { setCompetition(data); setLoading(false); })
      .catch((e) => { setError(e.message || "Competition not found"); setLoading(false); });
  }, [id]);

  const handleRegister = async () => {
    if (!isAuthenticated) { navigate("/login"); return; }
    if (!id) return;
    setRegistering(true);
    setRegError("");
    setRegSuccess("");
    try {
      await registrationsService.create({ competition: id });
      setRegistered(true);
      setRegSuccess("Successfully registered! Your registration is pending approval.");
    } catch (e: any) {
      setRegError(e.message || "Failed to register. You may already be registered.");
    } finally {
      setRegistering(false);
    }
  };

  const handleShare = () => {
    if (navigator.share && competition) {
      navigator.share({ title: competition.title, text: competition.description, url: window.location.href });
    } else {
      navigator.clipboard.writeText(window.location.href);
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="flex items-center justify-center py-32">
        <Loader className="w-8 h-8 text-blue-600 animate-spin" />
        <span className="ml-3 text-gray-600">Loading competition...</span>
      </div>
    </div>
  );

  if (error || !competition) return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-32 text-center">
        <div className="text-6xl mb-4">⚠️</div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Competition not found</h2>
        <p className="text-gray-600 mb-8">{error}</p>
        <Link to="/competitions" className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
          Back to Competitions
        </Link>
      </div>
    </div>
  );

  const categoryName = typeof competition.category === "object"
    ? (competition.category as any).name
    : String(competition.category);
  const registrationsCount = (competition as any).registrationsCount ?? 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <nav className="flex items-center space-x-2 text-sm text-gray-600">
            <Link to="/" className="hover:text-blue-600">Home</Link>
            <span>/</span>
            <Link to="/competitions" className="hover:text-blue-600">Competitions</Link>
            <span>/</span>
            <span className="text-gray-900">{competition.title}</span>
          </nav>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* Header */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sm:p-8">
              <div className="flex items-start justify-between mb-4">
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${categoryColors[categoryName] || "bg-gray-100 text-gray-700"}`}>
                  {categoryName}
                </span>
                <button onClick={handleShare} className="p-2 hover:bg-gray-100 rounded-lg transition-colors" title="Share">
                  <Share2 className="w-5 h-5 text-gray-600" />
                </button>
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">{competition.title}</h1>
              <div className="grid sm:grid-cols-2 gap-4 mb-6">
                <div className="flex items-center text-gray-700">
                  <Calendar className="w-5 h-5 mr-3 text-blue-600" />
                  <div>
                    <div className="text-sm text-gray-500">Date</div>
                    <div className="font-medium">{formatDate(competition.startDate, competition.endDate)}</div>
                  </div>
                </div>
                <div className="flex items-center text-gray-700">
                  <Clock className="w-5 h-5 mr-3 text-blue-600" />
                  <div>
                    <div className="text-sm text-gray-500">Day</div>
                    <div className="font-medium">Day {competition.dayNumber || 1}</div>
                  </div>
                </div>
                <div className="flex items-center text-gray-700">
                  <MapPin className="w-5 h-5 mr-3 text-blue-600" />
                  <div>
                    <div className="text-sm text-gray-500">Venue</div>
                    <div className="font-medium">{competition.building ? `${competition.venue}, ${competition.building}` : competition.venue}</div>
                  </div>
                </div>
                <div className="flex items-center text-gray-700">
                  <Users className="w-5 h-5 mr-3 text-blue-600" />
                  <div>
                    <div className="text-sm text-gray-500">Registrations</div>
                    <div className="font-medium">{registrationsCount} registered</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sm:p-8">
              <div className="flex items-center space-x-2 mb-4">
                <FileText className="w-5 h-5 text-blue-600" />
                <h2 className="text-2xl font-bold text-gray-900">About This Competition</h2>
              </div>
              <p className="text-gray-700 leading-relaxed">{competition.description || "No description available."}</p>
            </div>

            {/* Event Details */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sm:p-8">
              <div className="flex items-center space-x-2 mb-4">
                <Trophy className="w-5 h-5 text-blue-600" />
                <h2 className="text-2xl font-bold text-gray-900">Event Details</h2>
              </div>
              <div className="grid sm:grid-cols-2 gap-4 text-sm">
                <div className="flex justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-600">Category:</span>
                  <span className="font-semibold text-gray-900">{categoryName}</span>
                </div>
                <div className="flex justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-600">Venue:</span>
                  <span className="font-semibold text-gray-900">{competition.venue}</span>
                </div>
                {competition.building && (
                  <div className="flex justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-gray-600">Building:</span>
                    <span className="font-semibold text-gray-900">{competition.building}</span>
                  </div>
                )}
                <div className="flex justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-600">Start Date:</span>
                  <span className="font-semibold text-gray-900">{new Date(competition.startDate).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-600">End Date:</span>
                  <span className="font-semibold text-gray-900">{new Date(competition.endDate).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-600">Total Registrations:</span>
                  <span className="font-semibold text-gray-900">{registrationsCount}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-20 space-y-6">
              {/* Registration Card */}
              <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
                <div className="text-center mb-6">
                  <div className="text-3xl font-bold text-blue-600 mb-1">{registrationsCount}</div>
                  <div className="text-sm text-gray-600">Total Registrations</div>
                </div>

                {regSuccess && (
                  <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg flex items-start space-x-2">
                    <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-green-700">{regSuccess}</p>
                  </div>
                )}
                {regError && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-sm text-red-700">{regError}</p>
                  </div>
                )}

                {registered ? (
                  <div className="w-full py-3 bg-green-100 text-green-700 text-center rounded-lg font-semibold flex items-center justify-center space-x-2">
                    <CheckCircle className="w-5 h-5" /><span>Registered!</span>
                  </div>
                ) : (
                  <button
                    onClick={handleRegister}
                    disabled={registering}
                    className="block w-full py-3 bg-gradient-to-r from-blue-700 to-blue-600 text-white text-center rounded-lg hover:from-blue-800 hover:to-blue-700 transition-all font-semibold shadow-md hover:shadow-lg mb-4 disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {registering ? (
                      <span className="flex items-center justify-center space-x-2">
                        <Loader className="w-4 h-4 animate-spin" /><span>Registering...</span>
                      </span>
                    ) : isAuthenticated ? "Register Now" : "Login to Register"}
                  </button>
                )}

                <Link
                  to="/calendar"
                  className="block w-full py-3 border-2 border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors font-semibold text-center"
                >
                  View on Calendar
                </Link>
              </div>

              {/* Quick Info */}
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200">
                <h3 className="font-bold text-gray-900 mb-4">Quick Information</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Category:</span>
                    <span className="font-semibold text-gray-900">{categoryName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Day Number:</span>
                    <span className="font-semibold text-gray-900">Day {competition.dayNumber || 1}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Entry Fee:</span>
                    <span className="font-semibold text-green-600">Free</span>
                  </div>
                </div>
              </div>

              {/* Contact */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="font-bold text-gray-900 mb-4">Need Help?</h3>
                <p className="text-sm text-gray-600 mb-4">Have questions about this competition? Our support team is here to help!</p>
                <Link to="/chat" className="block w-full py-2 bg-gray-100 text-gray-700 text-center rounded-lg hover:bg-gray-200 transition-colors font-medium">
                  Contact Support
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
