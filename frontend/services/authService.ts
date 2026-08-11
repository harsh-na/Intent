import { api } from "./api";

export const authService = {
  async signup(payload: { name: string; email: string; password: string }) {
    const response = await api.post("/auth/signup", payload);
    return response.data; // { success: true, token, user }
  },

  async login(payload: { email: string; password: string }) {
    const response = await api.post("/auth/login", payload);
    return response.data; // { success: true, token, user }
  },

  async logout() {
    const response = await api.post("/auth/logout");
    return response.data;
  },
};
export default authService;
