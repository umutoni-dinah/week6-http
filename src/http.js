const BASE_URL = "https://jsonplaceholder.typicode.com";

async function request(path, options = {}) {
  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export const api = {
  getPosts: (query = "") => request(`/posts${query}`),

  createPost: (post) =>
    request("/posts", {
      method: "POST",
      body: JSON.stringify(post),
    }),

  updatePost: (id, updates) =>
    request(`/posts/${id}`, {
      method: "PATCH",
      body: JSON.stringify(updates),
    }),

  deletePost: (id) =>
    request(`/posts/${id}`, {
      method: "DELETE",
    }),
};