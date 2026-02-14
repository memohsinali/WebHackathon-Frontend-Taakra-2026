import { useState, useEffect, useCallback } from "react";
import { Search, Filter, X, SlidersHorizontal } from "lucide-react";
import { useSearchParams } from "react-router";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import CompetitionCard from "../components/CompetitionCard";
import competitionsService, { Competition } from "../services/competitions.service";
import categoriesService, { Category } from "../services/categories.service";

function formatDate(start: string, end: string) {
  const s = new Date(start);
  const e = new Date(end);
  if (s.toDateString() === e.toDateString())
    return s.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  return `${s.toLocaleDateString("en-US", { month: "long", day: "numeric" })} - ${e.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}`;
}

export default function CompetitionsListing() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get("category") || "all");
  const [sortBy, setSortBy] = useState(searchParams.get("sort") || "trending");
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [competitions, setCompetitions] = useState<Competition[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    categoriesService.getAll().then(setCategories).catch(() => {});
  }, []);

  const fetchCompetitions = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params: Record<string, string> = { sort: sortBy };
      if (searchQuery) params.search = searchQuery;
      if (selectedCategory && selectedCategory !== "all") params.category = selectedCategory;
      const res = await competitionsService.getAll(params as any);
      setCompetitions(res.competitions);
      setCount(res.count);
    } catch (e: any) {
      setError(e.message || "Failed to load competitions");
    } finally {
      setLoading(false);
    }
  }, [searchQuery, selectedCategory, sortBy]);

  useEffect(() => {
    const timer = setTimeout(fetchCompetitions, 300);
    return () => clearTimeout(timer);
  }, [fetchCompetitions]);

  const handleSearch = (val: string) => {
    setSearchQuery(val);
    const p = new URLSearchParams(searchParams);
    if (val) p.set("search", val); else p.delete("search");
    setSearchParams(p);
  };

  const handleCategory = (catId: string) => {
    setSelectedCategory(catId);
    const p = new URLSearchParams(searchParams);
    if (catId && catId !== "all") p.set("category", catId); else p.delete("category");
    setSearchParams(p);
  };

  const handleSort = (val: string) => {
    setSortBy(val);
    const p = new URLSearchParams(searchParams);
    p.set("sort", val);
    setSearchParams(p);
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
    setSortBy("trending");
    setSearchParams({});
  };

  const toCard = (c: Competition) => ({
    id: c._id,
    title: c.title,
    category: typeof c.category === "object" ? (c.category as any).name : String(c.category),
    date: formatDate(c.startDate, c.endDate),
    venue: c.building ? `${c.venue}, ${c.building}` : c.venue,
    registrations: (c as any).registrationsCount ?? 0,
    description: c.description,
  });

  const FilterSidebar = () => (
    <div className="space-y-6">
      <div>
        <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
          <Filter className="w-4 h-4 mr-2" />Category
        </h3>
        <div className="space-y-2">
          <button onClick={() => handleCategory("all")}
            className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${selectedCategory === "all" ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`}>
            All
          </button>
          {categories.map((cat) => (
            <button key={cat._id} onClick={() => handleCategory(cat._id)}
              className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${selectedCategory === cat._id ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`}>
              {cat.name}
            </button>
          ))}
        </div>
      </div>
      <button onClick={clearFilters}
        className="w-full px-4 py-2 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium">
        Clear All Filters
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">All Competitions</h1>
          <p className="text-gray-600">Discover and register for exciting university events</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input type="text" placeholder="Search competitions..." value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div className="sm:w-64">
              <select value={sortBy} onChange={(e) => handleSort(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="trending">Trending</option>
                <option value="most-registrations">Most Registrations</option>
                <option value="new">Newest First</option>
              </select>
            </div>
            <button onClick={() => setShowMobileFilters(!showMobileFilters)}
              className="sm:hidden flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg">
              <SlidersHorizontal className="w-5 h-5" /><span>Filters</span>
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-4 gap-6">
          <div className="hidden lg:block lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 sticky top-20">
              <FilterSidebar />
            </div>
          </div>

          {showMobileFilters && (
            <div className="lg:hidden fixed inset-0 bg-black/50 z-50" onClick={() => setShowMobileFilters(false)}>
              <div className="absolute right-0 top-0 bottom-0 w-80 max-w-full bg-white shadow-2xl p-6 overflow-y-auto"
                onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-gray-900">Filters</h2>
                  <button onClick={() => setShowMobileFilters(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <FilterSidebar />
              </div>
            </div>
          )}

          <div className="lg:col-span-3">
            {loading ? (
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {[1,2,3,4,5,6].map((i) => (
                  <div key={i} className="bg-white rounded-xl shadow-md border border-gray-100 h-72 animate-pulse">
                    <div className="h-48 bg-gray-200 rounded-t-xl"></div>
                    <div className="p-5 space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="text-center py-16 bg-white rounded-lg shadow-sm border border-gray-200">
                <div className="text-6xl mb-4">⚠️</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Failed to load competitions</h3>
                <p className="text-gray-600 mb-6">{error}</p>
                <button onClick={fetchCompetitions}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">Retry</button>
              </div>
            ) : competitions.length > 0 ? (
              <>
                <div className="mb-4 text-sm text-gray-600">
                  Showing <span className="font-semibold">{count}</span> competitions
                </div>
                <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {competitions.map((c) => <CompetitionCard key={c._id} {...toCard(c)} />)}
                </div>
              </>
            ) : (
              <div className="text-center py-16 bg-white rounded-lg shadow-sm border border-gray-200">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No competitions found</h3>
                <p className="text-gray-600 mb-6">Try adjusting your filters or search query</p>
                <button onClick={clearFilters}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">Clear Filters</button>
              </div>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
