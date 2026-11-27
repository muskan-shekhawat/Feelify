import axios from "axios";

const API_ORIGIN = import.meta.env.VITE_API_URL || "";

const apiClient = axios.create({
  baseURL: API_ORIGIN ? `${API_ORIGIN}/api` : "/api",
  timeout: 12000,
});

export async function fetchHealth() {
  const { data } = await apiClient.get("/health");
  return data;
}

export async function fetchDiscover() {
  const { data } = await apiClient.get("/discover");
  return data;
}

export async function fetchMoodPlaylist(mood, variant = 0) {
  const { data } = await apiClient.get(`/playlist/${encodeURIComponent(mood)}`, {
    params: { variant },
  });
  return data;
}

export async function searchSpotify(query) {
  const { data } = await apiClient.get("/search", {
    params: { q: query },
  });
  return data;
}

export async function submitFeedback(payload) {
  const { data } = await apiClient.post("/feedback", payload);
  return data;
}

export async function submitContact(payload) {
  const { data } = await apiClient.post("/contact", payload);
  return data;
}
