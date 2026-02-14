import { useState, useEffect } from "react";
import { Trophy, Users, Plus, Trash2, Eye, Loader, LogOut } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../contexts/AuthContext";
import competitionsService, { Competition, CreateCompetitionData } from "../services/competitions.service";
import categoriesService, { Category } from "../services/categories.service";
import registrationsService, { Registration } from "../services/registrations.service";
import adminService from "../services/admin.service";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("competitions");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showRegistrationsModal, setShowRegistrationsModal] = useState(false);
  const [selectedCompetition, setSelectedCompetition] = useState<Competition | null>(null);
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  // Competitions
  const [competitions, setCompetitions] = useState<Competition[]>([]);
  const [compsLoading, setCompsLoading] = useState(true);

  // Categories
  const [categories, setCategories] = useState<Category[]>([]);

  // Registrations for selected competition
  const [competitionRegistrations, setCompetitionRegistrations] = useState<Registration[]>([]);
  const [regsLoading, setRegsLoading] = useState(false);

  // Stats
  const [totalUsers, setTotalUsers] = useState(0);
  const [statsLoading, setStatsLoading] = useState(true);

  // Add competition form
  const [newComp, setNewComp] = useState<CreateCompetitionData>({
    title: "",
    description: "",
    category: "",
    venue: "",
    building: "",
    startDate: "",
    endDate: "",
  });
  const [addLoading, setAddLoading] = useState(false);
  const [addError, setAddError] = useState("");

  const sidebarItems = [
    { id: "competitions", icon: Trophy, label: "Competitions" },
  ];

  // Load competitions, categories, and stats on mount
  useEffect(() => {
    setCompsLoading(true);
    setStatsLoading(true);

    Promise.all([
      competitionsService.getAll({ limit: 100 } as any),
      categoriesService.getAll(),
      adminService.getStats()
    ])
      .then(([compsRes, catsRes, statsRes]) => {
        setCompetitions(compsRes.competitions);
        setCategories(catsRes);
        setTotalUsers(statsRes.totalUsers || 0);
      })
      .catch(() => {})
      .finally(() => {
        setCompsLoading(false);
        setStatsLoading(false);
      });
  }, []);

  const handleDeleteComp = async (id: string) => {
    if (!confirm("Delete this competition?")) return;
    try {
      await competitionsService.delete(id);
      setCompetitions((prev) => prev.filter((c) => c._id !== id));
    } catch { /* ignore */ }
  };

  const handleAddComp = async () => {
    setAddLoading(true);
    setAddError("");
    try {
      const created = await competitionsService.create(newComp);
      setCompetitions((prev) => [created, ...prev]);
      setShowAddModal(false);
      setNewComp({ title: "", description: "", category: "", venue: "", building: "", startDate: "", endDate: "" });
    } catch (e: any) {
      setAddError(e.message || "Failed to create competition");
    } finally {
      setAddLoading(false);
    }
  };

  const handleViewRegistrations = async (competition: Competition) => {
    setSelectedCompetition(competition);
    setShowRegistrationsModal(true);
    setRegsLoading(true);
    try {
      const allRegs = await registrationsService.getAll();
      // Filter registrations for this specific competition
      const filtered = allRegs.filter(reg => {
        const compId = typeof reg.competition === 'object' ? reg.competition._id : reg.competition;
        return compId === competition._id;
      });
      setCompetitionRegistrations(filtered);
    } catch {
      setCompetitionRegistrations([]);
    } finally {
      setRegsLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Admin Header */}
      <div className="bg-gradient-to-r from-blue-900 to-blue-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link to="/" className="text-2xl font-bold">TAAKRA ADMIN</Link>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm">{user?.name || "Admin"}</span>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 px-4 py-2 bg-white/20 rounded-lg hover:bg-white/30 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Card */}
        <div className="mb-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <Users className="w-8 h-8 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600 font-medium">Total Registered Users</p>
                  <p className="text-3xl font-bold text-gray-900">
                    {statsLoading ? (
                      <Loader className="w-6 h-6 text-blue-600 animate-spin inline" />
                    ) : (
                      totalUsers
                    )}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600">Total Competitions</p>
                <p className="text-2xl font-bold text-gray-900">{competitions.length}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sticky top-4">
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
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Competitions Tab */}
            {activeTab === "competitions" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h1 className="text-3xl font-bold text-gray-900">Manage Competitions</h1>
                  <button
                    onClick={() => setShowAddModal(true)}
                    className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <Plus className="w-5 h-5" />
                    <span>Add Competition</span>
                  </button>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200">
                  {compsLoading ? (
                    <div className="flex items-center justify-center py-16">
                      <Loader className="w-6 h-6 text-blue-600 animate-spin" />
                    </div>
                  ) : competitions.length === 0 ? (
                    <div className="text-center py-16">
                      <Trophy className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600">No competitions yet. Add your first competition!</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-200">
                          <tr>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Title</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Category</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Venue</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Date</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                          {competitions.map((comp) => {
                            const catName = typeof comp.category === "object" ? (comp.category as any).name : String(comp.category);
                            return (
                              <tr key={comp._id} className="hover:bg-gray-50">
                                <td className="px-6 py-4">
                                  <div className="font-medium text-gray-900">{comp.title}</div>
                                </td>
                                <td className="px-6 py-4">
                                  <span className="text-sm text-gray-600">{catName}</span>
                                </td>
                                <td className="px-6 py-4">
                                  <span className="text-sm text-gray-600">{comp.venue}</span>
                                </td>
                                <td className="px-6 py-4">
                                  <span className="text-sm text-gray-600">{new Date(comp.startDate).toLocaleDateString()}</span>
                                </td>
                                <td className="px-6 py-4">
                                  <div className="flex items-center space-x-2">
                                    <button
                                      onClick={() => handleViewRegistrations(comp)}
                                      className="flex items-center space-x-1 px-3 py-1 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                    >
                                      <Users className="w-4 h-4" />
                                      <span className="text-sm font-medium">View Registrations</span>
                                    </button>
                                    <Link to={`/competitions/${comp._id}`} className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg">
                                      <Eye className="w-4 h-4" />
                                    </Link>
                                    <button
                                      onClick={() => handleDeleteComp(comp._id)}
                                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Competition Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Add New Competition</h2>
            {addError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-700">{addError}</p>
              </div>
            )}
            <div className="grid sm:grid-cols-2 gap-4 mb-6">
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Title *</label>
                <input
                  type="text"
                  value={newComp.title}
                  onChange={(e) => setNewComp({ ...newComp, title: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., Annual Hackathon 2026"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Category *</label>
                <select
                  value={newComp.category}
                  onChange={(e) => setNewComp({ ...newComp, category: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select category</option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat._id}>{cat.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Venue *</label>
                <input
                  type="text"
                  value={newComp.venue}
                  onChange={(e) => setNewComp({ ...newComp, venue: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., Main Auditorium"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Building</label>
                <input
                  type="text"
                  value={newComp.building}
                  onChange={(e) => setNewComp({ ...newComp, building: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., Academic Block"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Start Date *</label>
                <input
                  type="datetime-local"
                  value={newComp.startDate}
                  onChange={(e) => setNewComp({ ...newComp, startDate: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">End Date *</label>
                <input
                  type="datetime-local"
                  value={newComp.endDate}
                  onChange={(e) => setNewComp({ ...newComp, endDate: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  rows={4}
                  value={newComp.description}
                  onChange={(e) => setNewComp({ ...newComp, description: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Describe the competition..."
                ></textarea>
              </div>
            </div>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => { setShowAddModal(false); setAddError(""); }}
                className="px-4 py-2 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAddComp}
                disabled={addLoading || !newComp.title || !newComp.category || !newComp.venue || !newComp.startDate || !newComp.endDate}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center space-x-2"
              >
                {addLoading && <Loader className="w-4 h-4 animate-spin" />}
                <span>Create Competition</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Registrations Modal */}
      {showRegistrationsModal && selectedCompetition && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Registered Users</h2>
                <p className="text-sm text-gray-600 mt-1">{selectedCompetition.title}</p>
              </div>
              <button
                onClick={() => { setShowRegistrationsModal(false); setSelectedCompetition(null); }}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {regsLoading ? (
              <div className="flex items-center justify-center py-16">
                <Loader className="w-6 h-6 text-blue-600 animate-spin" />
              </div>
            ) : competitionRegistrations.length === 0 ? (
              <div className="text-center py-16">
                <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No registrations yet for this competition.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Student Name</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Email</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Team Name</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Status</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Registered</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {competitionRegistrations.map((reg) => {
                      const u = typeof reg.user === "object" ? reg.user : null;
                      return (
                        <tr key={reg._id} className="hover:bg-gray-50">
                          <td className="px-6 py-4">
                            <div className="font-medium text-gray-900">{u?.name || "—"}</div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-sm text-gray-600">{u?.email || "—"}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-sm text-gray-600">{reg.teamName || "Individual"}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              reg.status === 'approved' ? 'bg-green-100 text-green-800' :
                              reg.status === 'rejected' ? 'bg-red-100 text-red-800' :
                              'bg-yellow-100 text-yellow-800'
                            }`}>
                              {reg.status}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-sm text-gray-600">{new Date(reg.createdAt).toLocaleDateString()}</span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                <div className="mt-4 px-6 py-3 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600">
                    <span className="font-semibold text-gray-900">{competitionRegistrations.length}</span> total registration(s) •{" "}
                    <span className="font-semibold text-green-700">{competitionRegistrations.filter(r => r.status === 'approved').length}</span> approved •{" "}
                    <span className="font-semibold text-yellow-700">{competitionRegistrations.filter(r => r.status === 'pending').length}</span> pending •{" "}
                    <span className="font-semibold text-red-700">{competitionRegistrations.filter(r => r.status === 'rejected').length}</span> rejected
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
