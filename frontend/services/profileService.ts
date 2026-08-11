import { api } from "./api";

export interface UpdateProfilePayload {
  profile_picture?: string | null;
  name?: string;
  age?: number;
  gender?: string;
  dietary_preference?: string | null;
  smoking_preference?: string | null;
  drinking_preference?: string | null;
  locality?: string;
  bio?: string | null;
  interests?: string[];
  onboarding_completed?: boolean;
}

export const profileService = {
  async getProfile() {
    const response = await api.get("/user/profile");
    return response.data; // { success: true, user: {...} }
  },

  async updateProfile(payload: UpdateProfilePayload) {
    const response = await api.put("/user/profile", payload);
    return response.data; // { success: true, user: {...} }
  },
};
export default profileService;
