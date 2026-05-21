const STORAGE_KEY = "git-con-todos";

const addForm = document.getElementById("addForm");
const todoInput = document.getElementById("todoInput");
const todoList = document.getElementById("todoList");
const todoTemplate = document.getElementById("todoTemplate");
const footer = document.getElementById("footer");
const itemCount = document.getElementById("itemCount");
const clearCompleted = document.getElementById("clearCompleted");
const dateLabel = document.getElementById("dateLabel");
const filterBtns = document.querySelectorAll(".filter-btn");

let todos = loadTodos();
let currentFilter = "all";

function loadTodos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function generateId() {
  return crypto.randomUUID?.() ?? String(Date.now()) + Math.random();
}

function formatDate() {
  const now = new Date();
  const options = { weekday: "long", year: "numeric", month: "long", day: "numeric" };
  dateLabel.textContent = now.toLocaleDateString("zh-CN", options);
}

function getFilteredTodos() {
  switch (currentFilter) {
    case "active":
      return todos.filter((t) => !t.completed);
    case "completed":
      return todos.filter((t) => t.completed);
    default:
      return todos;
  }
}

function updateFooter() {
  const active = todos.filter((t) => !t.completed).length;
  const completed = todos.filter((t) => t.completed).length;

  if (todos.length === 0) {
    footer.hidden = true;
    return;
  }

  footer.hidden = false;
  itemCount.textContent = active === 0 ? "全部完成" : `${active} 项待办`;
  clearCompleted.disabled = completed === 0;
}

function render() {
  const filtered = getFilteredTodos();
  todoList.innerHTML = "";

  if (filtered.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty-state";
    const messages = {
      all: "还没有任务，添加一条开始吧",
      active: "没有进行中的任务",
      completed: "还没有已完成的任务",
    };
    empty.textContent = messages[currentFilter];
    todoList.appendChild(empty);
  } else {
    filtered.forEach((todo) => {
      const node = todoTemplate.content.cloneNode(true);
      const li = node.querySelector(".todo-item");
      const checkbox = node.querySelector(".todo-checkbox");
      const text = node.querySelector(".todo-text");
      const deleteBtn = node.querySelector(".delete-btn");

      li.dataset.id = todo.id;
      if (todo.completed) li.classList.add("completed");

      checkbox.checked = todo.completed;
      text.textContent = todo.text;

      checkbox.addEventListener("change", () => toggleTodo(todo.id));
      deleteBtn.addEventListener("click", () => removeTodo(todo.id));

      todoList.appendChild(node);
    });
  }

  updateFooter();
}

function addTodo(text) {
  const trimmed = text.trim();
  if (!trimmed) return;

  todos.unshift({
    id: generateId(),
    text: trimmed,
    completed: false,
    createdAt: Date.now(),
  });

  saveTodos();
  render();
}

function toggleTodo(id) {
  const todo = todos.find((t) => t.id === id);
  if (todo) {
    todo.completed = !todo.completed;
    saveTodos();
    render();
  }
}

function removeTodo(id) {
  todos = todos.filter((t) => t.id !== id);
  saveTodos();
  render();
}

function setFilter(filter) {
  currentFilter = filter;
  filterBtns.forEach((btn) => {
    const isActive = btn.dataset.filter === filter;
    btn.classList.toggle("active", isActive);
    btn.setAttribute("aria-selected", isActive);
  });
  render();
}

addForm.addEventListener("submit", (e) => {
  e.preventDefault();
  addTodo(todoInput.value);
  todoInput.value = "";
  todoInput.focus();
});

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => setFilter(btn.dataset.filter));
});

clearCompleted.addEventListener("click", () => {
  todos = todos.filter((t) => !t.completed);
  saveTodos();
  render();
});

formatDate();
render();
