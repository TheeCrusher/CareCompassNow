// All API calls to the Express backend go through this file.
// Centralizing them here means:
//   - If the API changes, you update it in one place
//   - Every component automatically gets the auth token without repeating that logic
//   - Error handling is consistent across the whole app

const API_BASE = '/api';

// Reads the JWT from localStorage to attach to authenticated requests
const getToken = () => localStorage.getItem('token');

// Builds the headers object. JSON content type is added by default,
// and the Authorization header is added if a token exists.
const headers = (includeContentType = true) => ({
  ...(includeContentType && { 'Content-Type': 'application/json' }),
  ...(getToken() && { Authorization: `Bearer ${getToken()}` }),
});

// Parses the response and throws a proper Error if the status is not OK.
// This means every API call can use try/catch — no manual status checking needed.
const handleResponse = async (res) => {
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Something went wrong');
  return data;
};

// ---- AUTH ----

export const registerUser = (body) =>
  fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify(body),
  }).then(handleResponse);

export const loginUser = (body) =>
  fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify(body),
  }).then(handleResponse);

// ---- LISTINGS ----

export const fetchListings = (params = {}) => {
  const qs = new URLSearchParams(params).toString();
  return fetch(`${API_BASE}/listings${qs ? `?${qs}` : ''}`, {
    headers: headers(false),
  }).then(handleResponse);
};

export const fetchListing = (id) =>
  fetch(`${API_BASE}/listings/${id}`, { headers: headers(false) }).then(handleResponse);

export const createListing = (body) =>
  fetch(`${API_BASE}/listings`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify(body),
  }).then(handleResponse);

export const updateListing = (id, body) =>
  fetch(`${API_BASE}/listings/${id}`, {
    method: 'PUT',
    headers: headers(),
    body: JSON.stringify(body),
  }).then(handleResponse);

export const deleteListing = (id) =>
  fetch(`${API_BASE}/listings/${id}`, {
    method: 'DELETE',
    headers: headers(false),
  });

// ---- MESSAGES ----

export const fetchConversations = () =>
  fetch(`${API_BASE}/messages/conversations`, { headers: headers(false) }).then(handleResponse);

export const startConversation = (body) =>
  fetch(`${API_BASE}/messages/conversations`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify(body),
  }).then(handleResponse);

export const fetchMessages = (conversationId) =>
  fetch(`${API_BASE}/messages/conversations/${conversationId}`, {
    headers: headers(false),
  }).then(handleResponse);

export const sendMessage = (conversationId, content) =>
  fetch(`${API_BASE}/messages/conversations/${conversationId}`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ content }),
  }).then(handleResponse);

// ---- REVIEWS ----

export const fetchReviews = (userId) =>
  fetch(`${API_BASE}/reviews/user/${userId}`, { headers: headers(false) }).then(handleResponse);

export const createReview = (body) =>
  fetch(`${API_BASE}/reviews`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify(body),
  }).then(handleResponse);
