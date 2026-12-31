const STORAGE_KEY = "aqsa_todos_v1";

const todoForm = document.getElementById("todoForm");
const todoInput = document.getElementById("todoInput");
const todoList = document.getElementById("todoList");
const emptyMessage = document.getElementById("emptyMessage");
const remainingCount = document.getElementById("remainingCount");
const clearCompletedBtn = document.getElementById("clearCompletedBtn");
const filterButtons = document.querySelectorAll(".filter-btn");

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

function getFilteredTodos() {
    if (currentFilter === "active") return todos.filter((t) => !t.completed);
    if (currentFilter === "completed") return todos.filter((t) => t.completed);
    return todos;
}

function render() {
    const visibleTodos = getFilteredTodos();
    todoList.innerHTML = "";

    visibleTodos.forEach((todo) => {
        const li = document.createElement("li");
        li.className = `todo-item ${todo.completed ? "completed" : ""}`;
        li.dataset.id = todo.id;

        const leftDiv = document.createElement("div");
        leftDiv.className = "todo-left";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = todo.completed;
        checkbox.setAttribute("aria-label", "تحديد المهمة كمكتملة");

        const span = document.createElement("span");
        span.className = "todo-text";
        span.textContent = todo.text;

        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.className = "btn-delete";
        deleteBtn.textContent = "حذف";

        leftDiv.append(checkbox, span);
        li.append(leftDiv, deleteBtn);
        todoList.appendChild(li);
    });

    emptyMessage.style.display = visibleTodos.length === 0 ? "block" : "none";

    const activeCount = todos.filter((t) => !t.completed).length;
    remainingCount.textContent = `${activeCount} المهام المتبقية`;
}

todoForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = todoInput.value.trim();
    if (!text) return;

    todos.unshift({
        id: Date.now().toString(),
        text,
        completed: false
    });

    saveTodos();
    todoInput.value = "";
    todoInput.focus();
    render();
});

todoList.addEventListener("change", (event) => {
    if (!event.target.matches('input[type="checkbox"]')) return;
    const item = event.target.closest(".todo-item");
    if (!item) return;

    const todo = todos.find((t) => t.id === item.dataset.id);
    if (!todo) return;

    todo.completed = event.target.checked;
    saveTodos();
    render();
});

todoList.addEventListener("click", (event) => {
    if (!event.target.classList.contains("btn-delete")) return;
    const item = event.target.closest(".todo-item");
    if (!item) return;

    todos = todos.filter((t) => t.id !== item.dataset.id);
    saveTodos();
    render();
});

clearCompletedBtn.addEventListener("click", () => {
    todos = todos.filter((t) => !t.completed);
    saveTodos();
    render();
});

filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
        currentFilter = btn.dataset.filter;
        filterButtons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        render();
    });
});

render();
