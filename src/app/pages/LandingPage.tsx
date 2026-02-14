import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowRight, Trophy, Calendar, Star, Search, TrendingUp, Sparkles } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import CompetitionCard from "../components/CompetitionCard";
import competitionsService, { Competition } from "../services/competitions.service";
import categoriesService, { Category } from "../services/categories.service";
import { useAuth } from "../contexts/AuthContext";
// @ts-ignore
import heroImage from "../assets/Taakra1.jpg";

const categoryIcons: Record<string, string> = {
  Technical: "💻", Cultural: "🎭", Sports: "⚽", Academic: "📚", Workshop: "🔧",
};

function formatDate(start: string, end: string) {
  const s = new Date(start);
  const e = new Date(end);
  if (s.toDateString() === e.toDateString())
    return s.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  return `${s.toLocaleDateString("en-US", { month: "long", day: "numeric" })} - ${e.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}`;
}

function Countdown({ targetDate }: { targetDate: Date }) {
  const [t, setT] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  useEffect(() => {
    const tick = () => {
      const diff = targetDate.getTime() - Date.now();
      if (diff <= 0) { setT({ days: 0, hours: 0, minutes: 0, seconds: 0 }); return; }
      setT({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff % 86400000) / 3600000),
        minutes: Math.floor((diff % 3600000) / 60000),
        seconds: Math.floor((diff % 60000) / 1000),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [targetDate]);
  const labels = [["Days", t.days], ["Hours", t.hours], ["Minutes", t.minutes], ["Seconds", t.seconds]] as const;
  return (
    <div className="grid grid-cols-4 gap-4 text-center">
      {labels.map(([label, val]) => (
        <div key={label} className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
          <div className="text-3xl font-bold text-blue-300">{String(val).padStart(2, "0")}</div>
          <div className="text-xs text-blue-100 mt-1">{label}</div>
        </div>
      ))}
    </div>
  );
}

const staticTestimonials = [
  { name: "Sarah Johnson", role: "Computer Science, 3rd Year", content: "Taakra has transformed how we participate in university events. The platform is intuitive and makes registration seamless!", avatar: "👩‍🎓" },
  { name: "Michael Chen", role: "Business Administration, 2nd Year", content: "I've discovered so many amazing competitions through Taakra. It's become my go-to platform for all university events.", avatar: "👨‍🎓" },
  { name: "Priya Sharma", role: "Engineering, 4th Year", content: "The AI chatbot is incredibly helpful! It helped me find the perfect competitions matching my interests.", avatar: "👩‍💼" },
];
const sponsors = [
  { name: "TechCorp", logo: "🏢" }, { name: "InnovateLab", logo: "🚀" },
  { name: "EduTech", logo: "📱" }, { name: "StartupHub", logo: "💡" }, { name: "FutureFund", logo: "💰" },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const { isAuthenticated, user, loading: authLoading } = useAuth();
  const [featuredCompetitions, setFeaturedCompetitions] = useState<Competition[]>([]);
  const [trendingCompetitions, setTrendingCompetitions] = useState<Competition[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [nextEvent, setNextEvent] = useState<Competition | null>(null);
  const [loading, setLoading] = useState(true);

  // Redirect logged-in users to appropriate dashboard
  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      if (user?.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    }
  }, [isAuthenticated, user, authLoading, navigate]);

  useEffect(() => {
    (async () => {
      try {
        const [featuredRes, trendingRes, catRes] = await Promise.all([
          competitionsService.getAll({ sort: "new", limit: 3 } as any),
          competitionsService.getAll({ sort: "most-registrations", limit: 3 } as any),
          categoriesService.getAll(),
        ]);
        setFeaturedCompetitions(featuredRes.competitions);
        setTrendingCompetitions(trendingRes.competitions);
        setCategories(catRes);
        if (featuredRes.competitions.length > 0) setNextEvent(featuredRes.competitions[0]);
      } catch { /* silent */ } finally { setLoading(false); }
    })();
  }, []);

  const toCard = (c: Competition) => ({
    id: c._id,
    title: c.title,
    category: typeof c.category === "object" ? (c.category as any).name : String(c.category),
    date: formatDate(c.startDate, c.endDate),
    venue: c.building ? `${c.venue}, ${c.building}` : c.venue,
    registrations: (c as any).registrationsCount ?? 0,
    description: c.description,
  });

  const SkeletonCards = () => (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {[1, 2, 3].map((i) => (
        <div key={i} className="bg-white rounded-xl shadow-md border border-gray-100 h-72 animate-pulse">
          <div className="h-48 bg-gray-200 rounded-t-xl"></div>
          <div className="p-5 space-y-2">
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-3 bg-gray-200 rounded w-1/2"></div>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-950 via-blue-900 to-blue-800 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <img src={heroImage} alt="" className="w-full h-full object-cover" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full">
                <Sparkles className="w-4 h-4 text-yellow-300" />
                <span className="text-sm font-medium">Welcome to Taakra 2026</span>
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight">
                Discover, Register, <span className="text-blue-300">Compete</span>
              </h1>
              <p className="text-lg sm:text-xl text-blue-100 max-w-lg">
                Your ultimate platform for university competitions, workshops, and events. Join thousands of students in the pursuit of excellence.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/signup" className="flex items-center justify-center space-x-2 px-8 py-4 bg-white text-blue-900 rounded-lg hover:bg-blue-50 transition-all font-semibold shadow-xl hover:shadow-2xl group">
                  <span>Sign Up Now</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link to="/competitions" className="flex items-center justify-center space-x-2 px-8 py-4 bg-white/10 backdrop-blur-sm border-2 border-white/20 text-white rounded-lg hover:bg-white/20 transition-all font-semibold">
                  <Search className="w-5 h-5" />
                  <span>Explore Competitions</span>
                </Link>
              </div>
              <div className="grid grid-cols-3 gap-6 pt-8">
                <div className="text-center"><div className="text-3xl font-bold text-blue-300">500+</div><div className="text-sm text-blue-100 mt-1">Competitions</div></div>
                <div className="text-center"><div className="text-3xl font-bold text-blue-300">10K+</div><div className="text-sm text-blue-100 mt-1">Students</div></div>
                <div className="text-center"><div className="text-3xl font-bold text-blue-300">50+</div><div className="text-sm text-blue-100 mt-1">Categories</div></div>
              </div>
            </div>
            <div className="hidden lg:block">
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20">
                <div className="flex items-center space-x-2 mb-6">
                  <Calendar className="w-6 h-6 text-blue-300" />
                  <h3 className="text-xl font-semibold">Next Major Event</h3>
                </div>
                <div className="space-y-4">
                  <h4 className="text-2xl font-bold">{nextEvent ? nextEvent.title : "Annual Hackathon 2026"}</h4>
                  <Countdown targetDate={nextEvent ? new Date(nextEvent.startDate) : new Date("2026-03-15")} />
                  <Link
                    to={nextEvent ? `/competitions/${nextEvent._id}` : "/competitions"}
                    className="block w-full px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-semibold text-center transition-colors"
                  >
                    Register Now
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Competitions */}
      <section className="py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-10">
            <div>
              <div className="flex items-center space-x-2 mb-2">
                <Trophy className="w-6 h-6 text-blue-600" />
                <h2 className="text-3xl font-bold text-gray-900">Featured Competitions</h2>
              </div>
              <p className="text-gray-600">Don't miss out on these exciting opportunities</p>
            </div>
            <Link to="/competitions" className="hidden sm:flex items-center space-x-2 text-blue-600 hover:text-blue-700 font-medium">
              <span>View All</span><ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          {loading ? <SkeletonCards /> : featuredCompetitions.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredCompetitions.map((c) => <CompetitionCard key={c._id} {...toCard(c)} />)}
            </div>
          ) : <div className="text-center py-12 text-gray-500">No competitions available yet.</div>}
          <div className="sm:hidden mt-6">
            <Link to="/competitions" className="flex items-center justify-center space-x-2 w-full px-6 py-3 text-blue-600 hover:text-blue-700 font-medium">
              <span>View All Competitions</span><ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Trending Competitions */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-10">
            <div>
              <div className="flex items-center space-x-2 mb-2">
                <TrendingUp className="w-6 h-6 text-blue-600" />
                <h2 className="text-3xl font-bold text-gray-900">Trending Now</h2>
              </div>
              <p className="text-gray-600">Join the most popular competitions this month</p>
            </div>
          </div>
          {loading ? <SkeletonCards /> : trendingCompetitions.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {trendingCompetitions.map((c) => <CompetitionCard key={c._id} {...toCard(c)} />)}
            </div>
          ) : <div className="text-center py-12 text-gray-500">No trending competitions yet.</div>}
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Browse by Category</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">Find competitions that match your interests and skills</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6">
            {(categories.length > 0 ? categories.map((cat) => ({ id: cat._id, name: cat.name, desc: cat.description || "Events" })) :
              [{ id: "Technical", name: "Technical", desc: "Events" }, { id: "Cultural", name: "Cultural", desc: "Events" },
               { id: "Sports", name: "Sports", desc: "Events" }, { id: "Academic", name: "Academic", desc: "Events" },
               { id: "Workshop", name: "Workshop", desc: "Events" }]
            ).map((cat) => (
              <Link key={cat.id} to={`/competitions?category=${cat.id}`}
                className="group bg-white rounded-xl p-6 shadow-md hover:shadow-xl transition-all border border-gray-100 hover:border-blue-200">
                <div className="text-5xl mb-4 group-hover:scale-110 transition-transform">{categoryIcons[cat.name] || "🏆"}</div>
                <h3 className="font-semibold text-gray-900 mb-1">{cat.name}</h3>
                <p className="text-sm text-gray-600">{cat.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 sm:py-20 bg-gradient-to-br from-blue-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center space-x-2 mb-4">
              <Star className="w-6 h-6 text-blue-600 fill-blue-600" />
              <h2 className="text-3xl font-bold text-gray-900">What Students Say</h2>
            </div>
            <p className="text-gray-600 max-w-2xl mx-auto">Hear from students who have discovered their passion through Taakra</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {staticTestimonials.map((t, i) => (
              <div key={i} className="bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow border border-gray-100">
                <div className="flex items-center space-x-4 mb-4">
                  <div className="text-4xl">{t.avatar}</div>
                  <div><h4 className="font-semibold text-gray-900">{t.name}</h4><p className="text-sm text-gray-600">{t.role}</p></div>
                </div>
                <p className="text-gray-700 italic">"{t.content}"</p>
                <div className="flex mt-4 space-x-1">{[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 text-yellow-400 fill-yellow-400" />)}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sponsors */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Our Sponsors</h2>
            <p className="text-gray-600">Proud partners in fostering student excellence</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-8">
            {sponsors.map((s, i) => (
              <div key={i} className="flex flex-col items-center justify-center p-6 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                <div className="text-5xl mb-3">{s.logo}</div>
                <p className="font-semibold text-gray-700 text-sm">{s.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 sm:py-20 bg-gradient-to-r from-blue-700 to-blue-600 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Ready to Start Your Journey?</h2>
          <p className="text-lg text-blue-100 mb-8">Join Taakra today and unlock endless opportunities for growth, competition, and success.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/signup" className="px-8 py-4 bg-white text-blue-700 rounded-lg hover:bg-blue-50 transition-all font-semibold shadow-lg hover:shadow-xl">Create Free Account</Link>
            <Link to="/ai-chat" className="px-8 py-4 bg-blue-800 text-white rounded-lg hover:bg-blue-900 transition-all font-semibold border-2 border-white/20">Talk to AI Assistant</Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
