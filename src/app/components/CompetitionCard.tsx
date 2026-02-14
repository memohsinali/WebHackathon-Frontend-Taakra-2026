import { Calendar, MapPin, Users, ArrowRight } from "lucide-react";
import { Link } from "react-router";

interface CompetitionCardProps {
  id: string;
  title: string;
  category: string;
  date: string;
  venue: string;
  registrations?: number;
  image?: string;
  description?: string;
}

export default function CompetitionCard({
  id,
  title,
  category,
  date,
  venue,
  registrations,
  image,
  description,
}: CompetitionCardProps) {
  const categoryColors: Record<string, string> = {
    Technical: "bg-blue-100 text-blue-700",
    Cultural: "bg-purple-100 text-purple-700",
    Sports: "bg-green-100 text-green-700",
    Academic: "bg-orange-100 text-orange-700",
    Workshop: "bg-pink-100 text-pink-700",
  };

  return (
    <div className="group bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 hover:border-blue-200">
      {/* Image */}
      <div className="relative h-48 bg-gradient-to-br from-blue-100 to-blue-50 overflow-hidden">
        {image ? (
          <img src={image} alt={title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <div className="text-6xl opacity-20">🏆</div>
          </div>
        )}
        <div className="absolute top-3 left-3">
          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${categoryColors[category] || "bg-gray-100 text-gray-700"}`}>
            {category}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        <h3 className="font-bold text-lg text-gray-900 mb-2 group-hover:text-blue-700 transition-colors">
          {title}
        </h3>
        
        {description && (
          <p className="text-gray-600 text-sm mb-4 line-clamp-2">{description}</p>
        )}

        <div className="space-y-2 mb-4">
          <div className="flex items-center text-gray-600 text-sm">
            <Calendar className="w-4 h-4 mr-2 text-blue-600" />
            <span>{date}</span>
          </div>
          <div className="flex items-center text-gray-600 text-sm">
            <MapPin className="w-4 h-4 mr-2 text-blue-600" />
            <span>{venue}</span>
          </div>
          {registrations !== undefined && (
            <div className="flex items-center text-gray-600 text-sm">
              <Users className="w-4 h-4 mr-2 text-blue-600" />
              <span>{registrations} registered</span>
            </div>
          )}
        </div>

        <Link
          to={`/competitions/${id}`}
          className="flex items-center justify-between w-full px-4 py-2 bg-gradient-to-r from-blue-700 to-blue-600 text-white rounded-lg hover:from-blue-800 hover:to-blue-700 transition-all group/btn"
        >
          <span className="font-medium">View Details</span>
          <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
        </Link>
      </div>
    </div>
  );
}
