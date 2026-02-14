import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Loader } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { Link } from "react-router";
import competitionsService, { Competition } from "../services/competitions.service";

const categoryColors: Record<string, string> = {
  Technical: "bg-blue-500",
  Cultural: "bg-purple-500",
  Sports: "bg-green-500",
  Academic: "bg-orange-500",
  Workshop: "bg-pink-500",
};

const defaultColor = "bg-gray-500";

interface CalendarEvent {
  id: string;
  title: string;
  date: Date;
  endDate: Date;
  category: string;
  color: string;
}

export default function CalendarView() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<"month" | "day">("month");
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        // Try calendar endpoint first, fall back to getAll
        let competitions: Competition[];
        try {
          competitions = await competitionsService.getCalendar();
        } catch {
          const res = await competitionsService.getAll({ limit: 100 } as any);
          competitions = res.competitions;
        }

        const mapped: CalendarEvent[] = competitions.map((c) => {
          const catName = typeof c.category === "object" ? (c.category as any).name : String(c.category);
          return {
            id: c._id,
            title: c.title,
            date: new Date(c.startDate),
            endDate: new Date(c.endDate),
            category: catName,
            color: categoryColors[catName] || defaultColor,
          };
        });
        setEvents(mapped);

        // Jump to the month with the most upcoming events if not already shown
        if (mapped.length > 0) {
          const upcoming = mapped.filter((e) => e.date >= new Date());
          if (upcoming.length > 0) {
            setCurrentDate(new Date(upcoming[0].date.getFullYear(), upcoming[0].date.getMonth(), 1));
          }
        }
      } catch {
        // silently fail — show empty calendar
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days: (number | null)[] = [];
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }
    return days;
  };

  const getEventsForDay = (day: number | null) => {
    if (!day) return [];
    const d = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    return events.filter((event) => {
      const start = new Date(event.date.getFullYear(), event.date.getMonth(), event.date.getDate());
      const end = new Date(event.endDate.getFullYear(), event.endDate.getMonth(), event.endDate.getDate());
      return d >= start && d <= end;
    });
  };

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const days = getDaysInMonth(currentDate);

  // For agenda view: all events sorted by date
  const agendaEvents = [...events].sort((a, b) => a.date.getTime() - b.date.getTime());

  // Unique categories from events
  const categories = [...new Set(events.map((e) => e.category))];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Event Calendar</h1>
            <p className="text-gray-600">View all upcoming competitions and events</p>
          </div>

          {/* View Toggle */}
          <div className="flex items-center space-x-2 bg-white rounded-lg p-1 shadow-sm border border-gray-200">
            <button
              onClick={() => setView("month")}
              className={`px-4 py-2 rounded-md transition-colors ${
                view === "month" ? "bg-blue-600 text-white" : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              Month
            </button>
            <button
              onClick={() => setView("day")}
              className={`px-4 py-2 rounded-md transition-colors ${
                view === "day" ? "bg-blue-600 text-white" : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              Agenda
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-32">
            <Loader className="w-8 h-8 text-blue-600 animate-spin" />
            <span className="ml-3 text-gray-600">Loading calendar...</span>
          </div>
        ) : (
          <div className="grid lg:grid-cols-4 gap-6">
            {/* Calendar */}
            <div className="lg:col-span-3">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                {/* Calendar Header */}
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">
                    {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
                  </h2>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={previousMonth}
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => setCurrentDate(new Date())}
                      className="px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      Today
                    </button>
                    <button
                      onClick={nextMonth}
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {view === "month" ? (
                  <>
                    {/* Day Names */}
                    <div className="grid grid-cols-7 gap-2 mb-2">
                      {dayNames.map((day) => (
                        <div key={day} className="text-center text-sm font-semibold text-gray-600 py-2">
                          {day}
                        </div>
                      ))}
                    </div>

                    {/* Calendar Grid */}
                    <div className="grid grid-cols-7 gap-2">
                      {days.map((day, index) => {
                        const dayEvents = getEventsForDay(day);
                        const today = new Date();
                        const isToday = day === today.getDate() &&
                                       currentDate.getMonth() === today.getMonth() &&
                                       currentDate.getFullYear() === today.getFullYear();

                        return (
                          <div
                            key={index}
                            className={`min-h-24 p-2 border rounded-lg ${
                              day ? "bg-white hover:bg-gray-50" : "bg-gray-50"
                            } ${isToday ? "border-blue-500 border-2" : "border-gray-200"}`}
                          >
                            {day && (
                              <>
                                <div className={`text-sm font-medium mb-1 ${isToday ? "text-blue-600" : "text-gray-900"}`}>
                                  {day}
                                </div>
                                <div className="space-y-1">
                                  {dayEvents.slice(0, 2).map((event, idx) => (
                                    <Link
                                      key={idx}
                                      to={`/competitions/${event.id}`}
                                      className={`block text-xs ${event.color} text-white px-2 py-1 rounded truncate hover:opacity-90`}
                                      title={event.title}
                                    >
                                      {event.title}
                                    </Link>
                                  ))}
                                  {dayEvents.length > 2 && (
                                    <div className="text-xs text-gray-500 px-2">+{dayEvents.length - 2} more</div>
                                  )}
                                </div>
                              </>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </>
                ) : (
                  /* Agenda View */
                  <div className="space-y-4">
                    {agendaEvents.length === 0 ? (
                      <div className="text-center py-16">
                        <CalendarIcon className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-500">No events found.</p>
                      </div>
                    ) : (
                      agendaEvents.map((event, index) => (
                        <Link
                          key={index}
                          to={`/competitions/${event.id}`}
                          className="flex items-start space-x-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                        >
                          <div className="flex-shrink-0 w-16 text-center">
                            <div className="text-2xl font-bold text-gray-900">
                              {event.date.getDate()}
                            </div>
                            <div className="text-xs text-gray-600">
                              {monthNames[event.date.getMonth()].slice(0, 3)}
                            </div>
                          </div>
                          <div className="flex-1">
                            <h3 className="font-semibold text-gray-900 mb-1">{event.title}</h3>
                            <div className="flex items-center space-x-2">
                              <span className={`px-2 py-1 ${event.color} text-white text-xs rounded-full`}>
                                {event.category}
                              </span>
                            </div>
                          </div>
                        </Link>
                      ))
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Sidebar - Legend & Upcoming */}
            <div className="lg:col-span-1 space-y-6">
              {/* Category Legend */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="font-bold text-gray-900 mb-4 flex items-center">
                  <CalendarIcon className="w-5 h-5 mr-2 text-blue-600" />
                  Categories
                </h3>
                <div className="space-y-3">
                  {(categories.length > 0 ? categories : Object.keys(categoryColors)).map((cat) => (
                    <div key={cat} className="flex items-center space-x-3">
                      <div className={`w-4 h-4 rounded ${categoryColors[cat] || defaultColor}`}></div>
                      <span className="text-sm text-gray-700">{cat}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Upcoming Events */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="font-bold text-gray-900 mb-4">Next Up</h3>
                <div className="space-y-4">
                  {agendaEvents
                    .filter((e) => e.date >= new Date())
                    .slice(0, 4)
                    .map((event, index) => (
                      <Link
                        key={index}
                        to={`/competitions/${event.id}`}
                        className="block group"
                      >
                        <div className="flex items-start space-x-3">
                          <div className={`w-2 h-2 rounded-full ${event.color} mt-2 flex-shrink-0`}></div>
                          <div>
                            <h4 className="text-sm font-medium text-gray-900 group-hover:text-blue-600 transition-colors">
                              {event.title}
                            </h4>
                            <p className="text-xs text-gray-600 mt-1">
                              {monthNames[event.date.getMonth()]} {event.date.getDate()}
                            </p>
                          </div>
                        </div>
                      </Link>
                    ))}
                  {agendaEvents.filter((e) => e.date >= new Date()).length === 0 && (
                    <p className="text-sm text-gray-500">No upcoming events.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
