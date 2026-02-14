export interface Competition {
  id: string;
  title: string;
  category: "Technical" | "Cultural" | "Sports" | "Academic" | "Workshop";
  date: string;
  venue: string;
  registrations: number;
  description: string;
  status?: "Active" | "Draft" | "Completed";
}

export const competitions: Competition[] = [
  {
    id: "1",
    title: "Annual Hackathon 2026",
    category: "Technical",
    date: "March 15-17, 2026",
    venue: "Tech Building, Hall A",
    registrations: 234,
    description: "Join the most innovative coding competition of the year. Build solutions that matter.",
    status: "Active",
  },
  {
    id: "2",
    title: "Cultural Fest Dance Championship",
    category: "Cultural",
    date: "March 20, 2026",
    venue: "Main Auditorium",
    registrations: 156,
    description: "Showcase your dance talent in various categories including classical, contemporary, and fusion.",
    status: "Active",
  },
  {
    id: "3",
    title: "Inter-College Football Tournament",
    category: "Sports",
    date: "March 22-25, 2026",
    venue: "University Sports Complex",
    registrations: 89,
    description: "Compete for the championship trophy in this premier football tournament.",
    status: "Active",
  },
  {
    id: "4",
    title: "Research Paper Presentation",
    category: "Academic",
    date: "March 18, 2026",
    venue: "Conference Hall B",
    registrations: 67,
    description: "Present your research findings to an esteemed panel of professors and industry experts.",
    status: "Active",
  },
  {
    id: "5",
    title: "Photography Workshop & Contest",
    category: "Workshop",
    date: "March 21, 2026",
    venue: "Media Center",
    registrations: 102,
    description: "Learn from professionals and compete in various photography categories.",
    status: "Active",
  },
  {
    id: "6",
    title: "Entrepreneurship Pitch Competition",
    category: "Academic",
    date: "March 28, 2026",
    venue: "Business School Auditorium",
    registrations: 45,
    description: "Pitch your startup ideas to venture capitalists and win funding opportunities.",
    status: "Active",
  },
  {
    id: "7",
    title: "Web Development Bootcamp",
    category: "Technical",
    date: "March 25, 2026",
    venue: "Computer Lab 3",
    registrations: 78,
    description: "Intensive 3-day web development workshop covering React, Node.js, and more.",
    status: "Active",
  },
  {
    id: "8",
    title: "Music Band Competition",
    category: "Cultural",
    date: "March 30, 2026",
    venue: "Open Air Theatre",
    registrations: 42,
    description: "Battle of the bands - show your musical talent and win amazing prizes.",
    status: "Active",
  },
  {
    id: "9",
    title: "Basketball 3v3 Tournament",
    category: "Sports",
    date: "April 2, 2026",
    venue: "Basketball Court",
    registrations: 96,
    description: "Fast-paced 3v3 basketball tournament with exciting prizes and trophies.",
    status: "Draft",
  },
];

export const categories = [
  { name: "Technical", icon: "💻", count: 45, color: "from-blue-500 to-blue-600" },
  { name: "Cultural", icon: "🎭", count: 32, color: "from-purple-500 to-purple-600" },
  { name: "Sports", icon: "⚽", count: 28, color: "from-green-500 to-green-600" },
  { name: "Academic", icon: "📚", count: 38, color: "from-orange-500 to-orange-600" },
  { name: "Workshop", icon: "🔧", count: 24, color: "from-pink-500 to-pink-600" },
];

export const testimonials = [
  {
    name: "Sarah Johnson",
    role: "Computer Science, 3rd Year",
    content: "Taakra has transformed how we participate in university events. The platform is intuitive and makes registration seamless!",
    avatar: "👩‍🎓",
  },
  {
    name: "Michael Chen",
    role: "Business Administration, 2nd Year",
    content: "I've discovered so many amazing competitions through Taakra. It's become my go-to platform for all university events.",
    avatar: "👨‍🎓",
  },
  {
    name: "Priya Sharma",
    role: "Engineering, 4th Year",
    content: "The AI chatbot is incredibly helpful! It helped me find the perfect competitions matching my interests.",
    avatar: "👩‍💼",
  },
];

export const sponsors = [
  { name: "TechCorp", logo: "🏢" },
  { name: "InnovateLab", logo: "🚀" },
  { name: "EduTech", logo: "📱" },
  { name: "StartupHub", logo: "💡" },
  { name: "FutureFund", logo: "💰" },
];
