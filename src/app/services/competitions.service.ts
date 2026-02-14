import api, { handleApiError } from './api';

export interface Competition {
  _id: string;
  title: string;
  description: string;
  category: {
    _id: string;
    name: string;
  } | string;
  venue: string;
  building?: string;
  startDate: string;
  endDate: string;
  dayNumber?: number;
  registrationDeadline?: string;
  maxParticipants?: number;
  currentParticipants?: number;
  status?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface CompetitionsResponse {
  success: boolean;
  count: number;
  data: Competition[];
}

export interface CompetitionResponse {
  success: boolean;
  data: Competition;
}

export interface CreateCompetitionData {
  title: string;
  description: string;
  category: string;
  venue: string;
  building?: string;
  startDate: string;
  endDate: string;
  dayNumber?: number;
  registrationDeadline?: string;
  maxParticipants?: number;
}

export interface CompetitionFilters {
  page?: number;
  limit?: number;
  sort?: string;
  search?: string;
  category?: string;
  status?: string;
}

const competitionsService = {
  // Get all competitions with filters
  async getAll(filters?: CompetitionFilters): Promise<{ competitions: Competition[]; count: number }> {
    try {
      const response = await api.get<CompetitionsResponse>('http://localhost:5000/api/competitions', { params: filters });
      return {
        competitions: response.data.data,
        count: response.data.count,
      };
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  // Get calendar view
  async getCalendar(): Promise<Competition[]> {
    try {
      const response = await api.get<CompetitionsResponse>('http://localhost:5000/api/competitions/calendar');
      return response.data.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  // Get single competition
  async getById(id: string): Promise<Competition> {
    try {
      const response = await api.get<CompetitionResponse>(`http://localhost:5000/api/competitions/${id}`);
      return response.data.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  // Create competition (Admin only)
  async create(data: CreateCompetitionData): Promise<Competition> {
    try {
      const response = await api.post<CompetitionResponse>('http://localhost:5000/api/competitions', data);
      return response.data.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  // Update competition (Admin only)
  async update(id: string, data: Partial<CreateCompetitionData>): Promise<Competition> {
    try {
      const response = await api.put<CompetitionResponse>(`http://localhost:5000/api/competitions/${id}`, data);
      return response.data.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  // Delete competition (Admin only)
  async delete(id: string): Promise<void> {
    try {
      await api.delete(`http://localhost:5000/api/competitions/${id}`);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },
};

export default competitionsService;
