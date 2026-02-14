import api, { handleApiError } from './api';

export interface Category {
  _id: string;
  name: string;
  description?: string;
  icon?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface CategoriesResponse {
  success: boolean;
  count: number;
  data: Category[];
}

export interface CategoryResponse {
  success: boolean;
  data: Category;
}

export interface CreateCategoryData {
  name: string;
  description?: string;
  icon?: string;
}

const categoriesService = {
  // Get all categories
  async getAll(): Promise<Category[]> {
    try {
      const response = await api.get<CategoriesResponse>('http://localhost:5000/api/categories');
      return response.data.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  // Get single category
  async getById(id: string): Promise<Category> {
    try {
      const response = await api.get<CategoryResponse>(`http://localhost:5000/api/categories/${id}`);
      return response.data.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  // Create category (Admin only)
  async create(data: CreateCategoryData): Promise<Category> {
    try {
      const response = await api.post<CategoryResponse>('http://localhost:5000/api/categories', data);
      return response.data.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  // Update category (Admin only)
  async update(id: string, data: Partial<CreateCategoryData>): Promise<Category> {
    try {
      const response = await api.put<CategoryResponse>(`http://localhost:5000/api/categories/${id}`, data);
      return response.data.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  // Delete category (Admin only)
  async delete(id: string): Promise<void> {
    try {
      await api.delete(`http://localhost:5000/api/categories/${id}`);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },
};

export default categoriesService;
