import { apiClient } from "@/services/http/apiClient";
import type { User } from "@/shared/types/user";
import type { PaginatedResponse, PaginationParams } from "@/shared/types/api";

export const usersService = {
  async getAll(params?: PaginationParams): Promise<PaginatedResponse<User>> {
    const { data } = await apiClient.get<PaginatedResponse<User>>("/users", { params });
    return data;
  },

  async getById(id: string): Promise<User> {
    const { data } = await apiClient.get<User>(`/users/${id}`);
    return data;
  },

  async create(payload: Partial<User>): Promise<User> {
    const { data } = await apiClient.post<User>("/users", payload);
    return data;
  },

  async update(id: string, payload: Partial<User>): Promise<User> {
    const { data } = await apiClient.patch<User>(`/users/${id}`, payload);
    return data;
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`/users/${id}`);
  },
};
