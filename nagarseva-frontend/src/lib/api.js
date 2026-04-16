const BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

export const getToken = () => localStorage.getItem("ns_token");
export const getUser = () => {
  try {
    const user = JSON.parse(localStorage.getItem("ns_user") || "null");
    if (!user) return null;
    const normalizedId = user._id || user.id;
    return normalizedId ? { ...user, id: normalizedId, _id: normalizedId } : user;
  } catch {
    return null;
  }
};

export const isLoggedIn = () => !!getToken();

export const logout = () => {
  localStorage.removeItem("ns_token");
  localStorage.removeItem("ns_user");
};

async function request(
  endpoint,
  method = "GET",
  body = null,
  isFormData = false,
) {
  const headers = {};
  if (!isFormData) headers["Content-Type"] = "application/json";
  if (getToken()) headers.Authorization = `Bearer ${getToken()}`;

  const options = { method, headers };
  if (body) options.body = isFormData ? body : JSON.stringify(body);

  const res = await fetch(`${BASE_URL}${endpoint}`, options);
  const contentType = res.headers.get("content-type") || "";
  let data;
  if (contentType.includes("application/json")) {
    data = await res.json();
  } else {
    const text = await res.text();
    data = text ? { message: text } : {};
  }
  if (!res.ok) throw new Error(data.message || "Something went wrong");
  return data;
}

const setAuthState = (payload) => {
  const normalizedId = payload.user?._id || payload.user?.id;
  const normalizedUser = {
    ...payload.user,
    id: normalizedId,
    _id: normalizedId,
  };
  localStorage.setItem("ns_token", payload.token);
  localStorage.setItem("ns_user", JSON.stringify(normalizedUser));
  return { ...payload, user: normalizedUser };
};

export const api = {
  register: async (name, email, password, city, area) => {
    const payload = await request("/auth/register", "POST", {
      name,
      email,
      password,
      city,
      area,
    });
    return setAuthState(payload);
  },

  login: async (email, password) => {
    const payload = await request("/auth/login", "POST", { email, password });
    return setAuthState(payload);
  },

  getIssues: async (filters = {}) => {
    const query = new URLSearchParams(filters).toString();
    return request(`/issues${query ? `?${query}` : ""}`);
  },

  getIssue: async (id) => request(`/issues/${id}`),
  createIssue: async (formData) => request("/issues", "POST", formData, true),
  upvoteIssue: async (id) => request(`/issues/${id}/upvote`, "PUT"),
  flagIssue: async (id) => request(`/issues/${id}/flag`, "PUT"),
  getComments: async (issueId) => request(`/comments/${issueId}`),
  addComment: async (issueId, text) =>
    request(`/comments/${issueId}`, "POST", { text }),
  adminGetIssues: async () => request("/admin/issues"),
  adminUpdateStatus: async (id, status, adminNote = "") =>
    request(`/admin/issues/${id}`, "PUT", { status, adminNote }),
  adminGetUsers: async () => request("/admin/users"),
  getMyProfile: async () => request("/users/me"),
  getLeaderboard: async (limit = 50) => request(`/users/leaderboard?limit=${limit}`),
  getShameboard: async (limit = 50) => request(`/users/shameboard?limit=${limit}`),
};

export const timeAgo = (dateString) => {
  const now = new Date();
  const date = new Date(dateString);
  const diff = Math.floor((now - date) / 1000);

  if (diff < 60) return `${diff} seconds ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)} minutes ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} hours ago`;
  return `${Math.floor(diff / 86400)} days ago`;
};

export const categoryEmoji = (cat) => {
  const map = {
    pothole: "🕳️",
    streetlight: "💡",
    garbage: "🗑️",
    water: "💧",
    tree: "🌳",
    road: "🚧",
    nowater: "🚰",
    other: "📢",
  };
  return map[cat] || "📢";
};

export const statusLabel = {
  reported: "📨 Reported",
  inprogress: "🔧 In Progress",
  fixed: "✅ Fixed",
  rejected: "🚫 Rejected",
};

export const backendBase =
  import.meta.env.VITE_BACKEND_BASE_URL || "http://localhost:5000";
