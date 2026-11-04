import "./style.css";
import { api } from "./http.js";

const app = document.querySelector("#app");

let posts = [];
let selectedUserId = "";
let createErrorMessage = "";
let isLoading = true;
let errorMessage = "";

function render() {
  app.replaceChildren();

  const heading = document.createElement("h1");
  heading.textContent = "Posts";
  heading.className = "mb-6 text-3xl font-bold";
  app.append(heading);

  const filterLabel = document.createElement("label");
  filterLabel.textContent = " Filter by user: ";
  filterLabel.htmlFor = "user-filter";

  const select = document.createElement("select");
  select.id = "user-filter";
  select.className = "rounded border p-2";

  const allUsersOption = document.createElement("option");
  allUsersOption.value = "";
  allUsersOption.textContent = "All users";
  select.append(allUsersOption);

  for (let userId = 1; userId <= 10; userId++) {
    const option = document.createElement("option");
    option.value = userId;
    option.textContent = `User ${userId}`;
    select.append(option);
  }

  select.value = selectedUserId;

  select.addEventListener("change", () => {
    selectedUserId = select.value;
    loadPosts();
  });

  filterLabel.append(select);
  app.append(filterLabel);

  const form = document.createElement("form");
  form.className = "my-4 grid gap-2";

  form.innerHTML = `
  <h2 class="text-xl font-semibold">Create a post</h2>
  <input
    name="title"
    placeholder="Post title"
    required
    class="rounded border p-2"
  />
  <textarea
    name="body"
    placeholder="Post body"
    required
    class="rounded border p-2"
  ></textarea>
  <button type="submit" class="rounded bg-blue-600 p-2 text-white">
    Add post
  </button>
`;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = new FormData(form);
    const newPost = {
      title: formData.get("title").trim(),
      body: formData.get("body").trim(),
      userId: Number(selectedUserId || 1),
    };

    try {
      createErrorMessage = "";
      const createdPost = await api.createPost(newPost);

      posts = [createdPost, ...posts];
      render();
    } catch (error) {
      createErrorMessage = error.message;
      render();
    }
  });

  app.append(form);

  if (createErrorMessage) {
    const message = document.createElement("p");
    message.textContent = `Could not create post: ${createErrorMessage}`;
    app.append(message);
  }
  if (isLoading) {
    const message = document.createElement("p");
    message.textContent = "Loading posts...";
    app.append(message);
    return;
  }

  if (errorMessage) {
    const message = document.createElement("p");
    message.textContent = `Could not load posts: ${errorMessage}`;
    app.append(message);
    return;
  }

  if (posts.length === 0) {
    const message = document.createElement("p");
    message.textContent = "No posts found.";
    app.append(message);
    return;
  }

  const list = document.createElement("section");
  list.className = "grid gap-4";

  for (const post of posts) {
    const card = document.createElement("article");
    card.className = "rounded-lg border p-4 shadow-sm";

    const title = document.createElement("h2");
    title.textContent = post.title;
    title.className = "mb-2 text-xl font-semibold";

    const body = document.createElement("p");
    body.textContent = post.body;

    card.append(title, body);

    const editButton = document.createElement("button");
    editButton.textContent = "Edit";
    editButton.className = "mt-3 rounded bg-yellow-500 px-3 py-1";

    editButton.addEventListener("click", async () => {
      const newTitle = prompt("Enter a new title:", post.title);

      if (!newTitle || !newTitle.trim()) {
        return;
      }

      try {
        const updatedPost = await api.updatePost(post.id, {
          title: newTitle.trim(),
        });

        posts = posts.map((item) =>
          item.id === post.id ? { ...item, title: updatedPost.title } : item,
        );

        render();
      } catch (error) {
        alert(`Could not update post: ${error.message}`);
      }
    });

    card.append(editButton);

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";
    deleteButton.className = "ml-2 rounded bg-red-600 px-3 py-1 text-white";

    deleteButton.addEventListener("click", async () => {
      const confirmed = confirm(`Delete "${post.title}"?`);

      if (!confirmed) {
        return;
      }

      try {
        await api.deletePost(post.id);

        // Remove the post only after the DELETE request succeeds.
        posts = posts.filter((item) => item.id !== post.id);
        render();
      } catch (error) {
        alert(`Could not delete post: ${error.message}`);
      }
    });

    card.append(deleteButton);

    list.append(card);
  }

  app.append(list);
}

async function loadPosts() {
  isLoading = true;
  errorMessage = "";
  render();

  try {
    const params = new URLSearchParams();

    if (selectedUserId) {
      params.set("userId", selectedUserId);
    } else {
      params.set("_limit", "10");
    }

    posts = await api.getPosts(`?${params.toString()}`);
  } catch (error) {
    errorMessage = error.message;
  } finally {
    isLoading = false;
    render();
  }
}

loadPosts();
