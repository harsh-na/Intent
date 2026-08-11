import { api } from "./api";

export interface IntentPayload {
  category: string;
  title: string;
  description: string;
  location: string;
  dishName?: string;
  costSplit?: string;
  peopleNeeded?: string;
  storeName?: string;
  freeDeliveryAmount?: string;
  platform?: string;
  budget?: string;
  foodPreference?: string;
  smokingPreference?: string;
  genderPreference?: string;
  pickupLocation?: string;
  destination?: string;
  departureTime?: string;
  subject?: string;
  duration?: string;
  mode?: string;
  gymName?: string;
  preferredTiming?: string;
  expires_at?: string;
}

export const mapToBackend = (flatData: IntentPayload) => {
  const { category, title, description, location, expires_at, ...rest } = flatData;
  const category_details: any = {};

  if (category === "Food Sharing") {
    category_details.dish_name = rest.dishName;
    category_details.cost_split = rest.costSplit;
    category_details.people_needed = rest.peopleNeeded ? parseInt(rest.peopleNeeded, 10) : undefined;
  } else if (category === "Delivery Sharing") {
    category_details.store_name = rest.storeName;
    category_details.amount_needed = rest.freeDeliveryAmount ? parseFloat(rest.freeDeliveryAmount) : undefined;
    category_details.platform = rest.platform;
  } else if (category === "Roommate") {
    category_details.budget = rest.budget;
    category_details.food_preference = rest.foodPreference;
    category_details.smoking_preference = rest.smokingPreference;
    category_details.gender_preference = rest.genderPreference;
  } else if (category === "Cab Sharing") {
    category_details.pickup_location = rest.pickupLocation;
    category_details.destination = rest.destination;
    category_details.departure_time = rest.departureTime;
  } else if (category === "Study Partner") {
    category_details.subject = rest.subject;
    category_details.duration = rest.duration;
    category_details.mode = rest.mode;
  } else if (category === "Gym Partner") {
    category_details.gym_name = rest.gymName;
    category_details.preferred_timing = rest.preferredTiming;
  }

  return {
    category,
    title,
    description,
    location,
    expires_at,
    category_details,
  };
};

export const mapFromBackend = (backendData: any, currentUserId?: string) => {
  const { category_details = {}, ...rest } = backendData;
  return {
    ...rest,
    isCompleted: rest.status === "COMPLETED",
    isUserOwned: currentUserId ? rest.creator_id === currentUserId : false,
    
    // Map details back
    dishName: category_details.dish_name,
    costSplit: category_details.cost_split,
    peopleNeeded: category_details.people_needed ? String(category_details.people_needed) : undefined,
    storeName: category_details.store_name,
    freeDeliveryAmount: category_details.amount_needed ? String(category_details.amount_needed) : undefined,
    platform: category_details.platform,
    budget: category_details.budget,
    foodPreference: category_details.food_preference,
    smokingPreference: category_details.smoking_preference,
    genderPreference: category_details.gender_preference,
    pickupLocation: category_details.pickup_location,
    destination: category_details.destination,
    departureTime: category_details.departure_time,
    subject: category_details.subject,
    duration: category_details.duration,
    mode: category_details.mode,
    gymName: category_details.gym_name,
    preferredTiming: category_details.preferred_timing,
    interested: Array.isArray(rest.interested_users) ? rest.interested_users.length : 0,
    timePosted: rest.created_at ? new Date(rest.created_at).toLocaleDateString() : "Just now",
    distance: "Nearby", // Placeholder for location routing
  };
};

export const intentService = {
  async create(payload: IntentPayload) {
    const backendPayload = mapToBackend(payload);
    const response = await api.post("/intents", backendPayload);
    return response.data; // { success: true, intent }
  },

  async getMy() {
    const response = await api.get("/intents/my");
    return response.data; // { success: true, intents: [] }
  },

  async getNearby(params: { category?: string; search?: string; page?: number; limit?: number }) {
    const response = await api.get("/intents", { params });
    return response.data; // { success: true, intents: [], pagination }
  },

  async update(id: string, payload: Partial<IntentPayload>) {
    const backendPayload = mapToBackend(payload as IntentPayload);
    const response = await api.put(`/intents/${id}`, backendPayload);
    return response.data; // { success: true, intent }
  },

  async delete(id: string) {
    const response = await api.delete(`/intents/${id}`);
    return response.data; // { success: true, message }
  },

  async complete(id: string) {
    const response = await api.patch(`/intents/${id}/complete`);
    return response.data; // { success: true, intent }
  },

  async expressInterest(id: string) {
    const response = await api.post(`/intents/${id}/interested`);
    return response.data; // { success: true, request }
  },

  async getReceivedInterests() {
    const response = await api.get('/interests/received');
    return response.data; // { success: true, requests: [] }
  },

  async getSentInterests() {
    const response = await api.get('/interests/sent');
    return response.data; // { success: true, requests: [] }
  },

  async acceptInterest(id: string) {
    const response = await api.patch(`/interests/${id}/accept`);
    return response.data; // { success: true, request }
  },

  async rejectInterest(id: string) {
    const response = await api.patch(`/interests/${id}/reject`);
    return response.data; // { success: true, request }
  },

  async reportUser(reportedUserId: string, reason: string) {
    const response = await api.post('/report', { reported_user_id: reportedUserId, reason });
    return response.data;
  },

  async blockUser(blockedUserId: string) {
    const response = await api.post('/block', { blocked_user_id: blockedUserId });
    return response.data;
  },

  async getChatMessages(requestId: string) {
    const response = await api.get(`/chats/${requestId}/messages`);
    return response.data; // { success: true, messages: [] }
  },

  async sendChatMessage(requestId: string, message: string) {
    const response = await api.post(`/chats/${requestId}/messages`, { message });
    return response.data; // { success: true, message: {} }
  },
};
export default intentService;
