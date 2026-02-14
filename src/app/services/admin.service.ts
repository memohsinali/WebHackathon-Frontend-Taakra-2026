import api, { handleApiError } from './api';

export interface AdminStats {
  totalUsers: number;
  totalCompetitions: number;
  totalRegistrations: number;
  registrationsByCompetition: Array<{
    _id: string;
    count: number;
    competition: {
      title: string;
    };
  }>;
  registrationsByStatus: Array<{
    _id: string;
    count: number;
  }>;
  recentRegistrations: number;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
  phone?: string;
  createdAt: string;
}

export interface AdminStatsResponse {
  success: boolean;
  data: AdminStats;
}

export interface UsersResponse {
  success: boolean;
  count: number;
  data: User[];
}

export interface UserResponse {
  success: boolean;
  data: User;
}

const adminService = {
  // Get admin stats
  async getStats(): Promise<AdminStats> {
    try {
      const response = await api.get<AdminStatsResponse>('http://localhost:5000/api/admin/stats');
      return response.data.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  // Get all users
  async getUsers(): Promise<User[]> {
    try {
      const response = await api.get<UsersResponse>('http://localhost:5000/api/admin/users');
      return response.data.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  // Add support member
  async addSupportMember(email: string): Promise<User> {
    try {
      const response = await api.post<UserResponse>('http://localhost:5000/api/admin/support', { email });
      return response.data.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  // Remove support member
  async removeSupportMember(email: string): Promise<User> {
    try {
      const response = await api.delete<UserResponse>(`http://localhost:5000/api/admin/support/${email}`);
      return response.data.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },
};

export default adminService;
