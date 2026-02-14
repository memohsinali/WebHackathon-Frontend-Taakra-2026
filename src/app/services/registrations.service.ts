import api, { handleApiError } from './api';

export interface TeamMember {
  name: string;
  email: string;
  phone: string;
}

export interface Registration {
  _id: string;
  user: {
    _id: string;
    name: string;
    email: string;
  } | string;
  competition: {
    _id: string;
    title: string;
    category: {
      _id: string;
      name: string;
    };
    startDate: string;
    venue: string;
  } | string;
  status: 'pending' | 'approved' | 'rejected';
  teamName?: string;
  members?: TeamMember[];
  createdAt: string;
  updatedAt?: string;
}

export interface RegistrationsResponse {
  success: boolean;
  count: number;
  data: Registration[];
}

export interface RegistrationResponse {
  success: boolean;
  data: Registration;
}

export interface CreateRegistrationData {
  competition: string;
  teamName?: string;
  members?: TeamMember[];
}

const registrationsService = {
  // Get my registrations
  async getMyRegistrations(): Promise<Registration[]> {
    try {
      const response = await api.get<RegistrationsResponse>('http://localhost:5000/api/registrations/my');
      return response.data.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  // Get all registrations (Admin/Support only)
  async getAll(): Promise<Registration[]> {
    try {
      const response = await api.get<RegistrationsResponse>('http://localhost:5000/api/registrations');
      return response.data.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  // Create registration
  async create(data: CreateRegistrationData): Promise<Registration> {
    try {
      const response = await api.post<RegistrationResponse>('http://localhost:5000/api/registrations', data);
      return response.data.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  // Approve registration (Admin/Support only)
  async approve(id: string): Promise<Registration> {
    try {
      const response = await api.put<RegistrationResponse>(`http://localhost:5000/api/registrations/${id}/approve`);
      return response.data.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  // Reject registration (Admin/Support only)
  async reject(id: string): Promise<Registration> {
    try {
      const response = await api.put<RegistrationResponse>(`http://localhost:5000/api/registrations/${id}/reject`);
      return response.data.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  // Delete registration
  async delete(id: string): Promise<void> {
    try {
      await api.delete(`http://localhost:5000/api/registrations/${id}`);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },
};

export default registrationsService;
