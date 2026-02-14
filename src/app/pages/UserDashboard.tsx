import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router";
import { LayoutDashboard, Calendar, User, MessageCircle, LogOut, Bell, Trophy, Clock, CheckCircle, X, Eye, Edit, Loader } from "lucide-react";
import Navbar from "../components/Navbar";
import { useAuth } from "../contexts/AuthContext";
import registrationsService, { Registration } from "../services/registrations.service";
import api, { handleApiError } from "../services/api";

export default function UserDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [showNotifications, setShowNotifications] = useState(false);
  const [profileData, setProfileData] = useState({
    name: "",
    email: "",
    phone: "",
  });
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saveSuccess, setSaveSuccess] = useState("");
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [regsLoading, setRegsLoading] = useState(true);
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  // Populate profile from auth context user
  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
      });
    }
  }, [user]);

  // Fetch registrations
  useEffect(() => {
    setRegsLoading(true);
    registrationsService.getMyRegistrations()
      .then(setRegistrations)
      .catch(() => {})
      .finally(() => setRegsLoading(false));
  }, []);

  const sidebarItems = [
    { id: "overview", icon: LayoutDashboard, label: "Dashboard" },
    { id: "registrations", icon: Calendar, label: "My Registrations" },
    { id: "profile", icon: User, label: "Profile" },
    { id: "chat", icon: MessageCircle, label: "Chat Support" },
  ];

  const totalRegs = registrations.length;
  const approvedRegs = registrations.filter((r) => r.status === "approved");
  const pendingRegs = registrations.filter((r) => r.status === "pending");

  const statusColor = (status: string) => {
    if (status === "approved") return "text-green-600 bg-green-50";
    if (status === "rejected") return "text-red-600 bg-red-50";
    return "text-yellow-600 bg-yellow-50";
  };

  const getCompetition = (reg: Registration) => {
    if (typeof reg.competition === "object") return reg.competition;
    return null;
  };

  const handleSaveProfile = async () => {
    setIsSaving(true);
    setSaveError("");
    setSaveSuccess("");
    try {
      await api.put("/api/auth/profile", { name: profileData.name, phone: profileData.phone });
      setSaveSuccess("Profile updated successfully.");
      setIsEditing(false);
    } catch (error: any) {
      setSaveError(handleApiError(error));
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sticky top-20">
              {/* User Info */}
              <div className="text-center pb-6 border-b border-gray-200 mb-6">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-600 to-blue-400 rounded-full mx-auto mb-3 flex items-center justify-center text-white text-2xl font-bold">
                  {profileData.name.charAt(0).toUpperCase() || "U"}
                </div>
                <h3 className="font-semibold text-gray-900">{profileData.name || "User"}</h3>
                <p className="text-sm text-gray-600">{profileData.email}</p>
              </div>

              {/* Navigation */}
              <nav className="space-y-2">
                {sidebarItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                        activeTab === item.id
                          ? "bg-blue-600 text-white"
                          : "text-gray-700 hover:bg-gray-100"
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="font-medium">{item.label}</span>
                    </button>
                  );
                })}
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut className="w-5 h-5" />
                  <span className="font-medium">Logout</span>
                </button>
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  {activeTab === "overview" && "Dashboard"}
                  {activeTab === "registrations" && "My Registrations"}
                  {activeTab === "profile" && "Profile Settings"}
                  {activeTab === "chat" && "Chat Support"}
                </h1>
              </div>
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-3 bg-white rounded-lg shadow-sm border border-gray-200 hover:bg-gray-50"
              >
                <Bell className="w-5 h-5 text-gray-700" />
                {pendingRegs.length > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                )}
              </button>
            </div>

            {/* Notifications Dropdown */}
            {showNotifications && (
              <div className="absolute right-4 mt-2 w-80 bg-white rounded-xl shadow-2xl border border-gray-200 p-4 z-50">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-900">Registration Status</h3>
                  <button onClick={() => setShowNotifications(false)}>
                    <X className="w-5 h-5 text-gray-400" />
                  </button>
                </div>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {registrations.length === 0 ? (
                    <p className="text-sm text-gray-500">No registrations yet.</p>
                  ) : (
                    registrations.slice(0, 5).map((reg) => {
                      const comp = getCompetition(reg);
                      return (
                        <div key={reg._id} className={`p-3 rounded-lg ${reg.status === "pending" ? "bg-blue-50" : "bg-gray-50"}`}>
                          <p className="text-sm text-gray-900">
                            {comp ? comp.title : "Competition"} — <span className="font-semibold capitalize">{reg.status}</span>
                          </p>
                          <p className="text-xs text-gray-500 mt-1">{new Date(reg.createdAt).toLocaleDateString()}</p>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* Overview Tab */}
            {activeTab === "overview" && (
              <div className="space-y-6">
                {/* Stats Cards */}
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="p-3 bg-blue-100 rounded-lg">
                        <Trophy className="w-6 h-6 text-blue-600" />
                      </div>
                    </div>
                    <div className="text-3xl font-bold text-gray-900 mb-1">{regsLoading ? "—" : totalRegs}</div>
                    <div className="text-sm text-gray-600">Total Registrations</div>
                  </div>

                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="p-3 bg-green-100 rounded-lg">
                        <CheckCircle className="w-6 h-6 text-green-600" />
                      </div>
                    </div>
                    <div className="text-3xl font-bold text-gray-900 mb-1">{regsLoading ? "—" : approvedRegs.length}</div>
                    <div className="text-sm text-gray-600">Approved</div>
                  </div>

                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="p-3 bg-orange-100 rounded-lg">
                        <Clock className="w-6 h-6 text-orange-600" />
                      </div>
                    </div>
                    <div className="text-3xl font-bold text-gray-900 mb-1">{regsLoading ? "—" : pendingRegs.length}</div>
                    <div className="text-sm text-gray-600">Pending</div>
                  </div>
                </div>

                {/* Upcoming Competitions */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-4">My Registered Competitions</h2>
                  {regsLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader className="w-6 h-6 text-blue-600 animate-spin" />
                    </div>
                  ) : approvedRegs.length === 0 ? (
                    <p className="text-gray-500 text-sm">No approved registrations yet.</p>
                  ) : (
                    <div className="space-y-4">
                      {approvedRegs.map((reg) => {
                        const comp = getCompetition(reg);
                        if (!comp) return null;
                        return (
                          <div
                            key={reg._id}
                            className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                          >
                            <div>
                              <h3 className="font-semibold text-gray-900">{comp.title}</h3>
                              <p className="text-sm text-gray-600 mt-1">
                                {new Date(comp.startDate).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
                              </p>
                            </div>
                            <Link
                              to={`/competitions/${comp._id}`}
                              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                            >
                              <Eye className="w-4 h-4" />
                              <span>View</span>
                            </Link>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Registrations Tab */}
            {activeTab === "registrations" && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200">
                {regsLoading ? (
                  <div className="flex items-center justify-center py-16">
                    <Loader className="w-6 h-6 text-blue-600 animate-spin" />
                    <span className="ml-2 text-gray-600">Loading registrations...</span>
                  </div>
                ) : registrations.length === 0 ? (
                  <div className="text-center py-16">
                    <Trophy className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No registrations yet</h3>
                    <p className="text-gray-600 mb-4">Browse competitions and register for events.</p>
                    <Link to="/competitions" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                      Browse Competitions
                    </Link>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                          <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Competition</th>
                          <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Category</th>
                          <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Date</th>
                          <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Status</th>
                          <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {registrations.map((reg) => {
                          const comp = getCompetition(reg);
                          const catName = comp && typeof comp.category === "object" ? comp.category.name : "";
                          return (
                            <tr key={reg._id} className="hover:bg-gray-50">
                              <td className="px-6 py-4">
                                <div className="font-medium text-gray-900">{comp ? comp.title : "—"}</div>
                              </td>
                              <td className="px-6 py-4">
                                <span className="text-sm text-gray-600">{catName || "—"}</span>
                              </td>
                              <td className="px-6 py-4">
                                <span className="text-sm text-gray-600">
                                  {comp ? new Date(comp.startDate).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) : "—"}
                                </span>
                              </td>
                              <td className="px-6 py-4">
                                <span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${statusColor(reg.status)}`}>
                                  {reg.status}
                                </span>
                              </td>
                              <td className="px-6 py-4">
                                {comp && (
                                  <Link
                                    to={`/competitions/${comp._id}`}
                                    className="text-blue-600 hover:text-blue-700 font-medium text-sm"
                                  >
                                    View Details
                                  </Link>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* Profile Tab */}
            {activeTab === "profile" && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-gray-900">Personal Information</h2>
                  <button
                    onClick={() => isEditing ? handleSaveProfile() : setIsEditing(true)}
                    disabled={isSaving}
                    className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                  >
                    {isSaving ? (
                      <Loader className="w-4 h-4 animate-spin" />
                    ) : isEditing ? (
                      <CheckCircle className="w-4 h-4" />
                    ) : (
                      <Edit className="w-4 h-4" />
                    )}
                    <span>{isSaving ? "Saving..." : isEditing ? "Save Changes" : "Edit Profile"}</span>
                  </button>
                </div>

                {saveSuccess && (
                  <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-sm text-green-700">{saveSuccess}</p>
                  </div>
                )}
                {saveError && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-sm text-red-700">{saveError}</p>
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                    <input
                      type="text"
                      value={profileData.name}
                      onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                      disabled={!isEditing}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                    <input
                      type="email"
                      value={profileData.email}
                      disabled
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                    <input
                      type="tel"
                      value={profileData.phone}
                      onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                      disabled={!isEditing}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50"
                      placeholder="Enter phone number"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
                    <input
                      type="text"
                      value={user?.role || "user"}
                      disabled
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500 capitalize"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Chat Tab */}
            {activeTab === "chat" && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
                <MessageCircle className="w-16 h-16 text-blue-600 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Need Help?</h2>
                <p className="text-gray-600 mb-6">Chat with our support team or use our AI assistant</p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link
                    to="/chat"
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Chat with Support
                  </Link>
                  <Link
                    to="/ai-chat"
                    className="px-6 py-3 border-2 border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
                  >
                    Talk to AI Assistant
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
