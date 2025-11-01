document.addEventListener("DOMContentLoaded", () => {
  let todos = JSON.parse(localStorage.getItem("todos")) || [];

  const taskInput = document.getElementById("input-task");
  const dateInput = document.getElementById("task-date");
  const timeInput = document.getElementById("task-time");
  const detailInput = document.getElementById("task-detail");
  const priorityInput = document.getElementById("task-priority");
  const addBtn = document.getElementById("addbtn");
  const deleteAllBtn = document.getElementById("deleteAllBtn");
  const todoList = document.getElementById("todoList");
  const searchInput = document.getElementById("searchinput");
  const filterSelect = document.getElementById("filtertask");
  const sortSelect = document.getElementById("sorttask");

  addBtn.addEventListener("click", addTodo);
  deleteAllBtn.addEventListener("click", deleteAll);
  searchInput.addEventListener("input", renderTodo);
  filterSelect.addEventListener("change", renderTodo);
  sortSelect.addEventListener("change", renderTodo);

  function addTodo() {
    const task = taskInput.value.trim();
    const date = dateInput.value;
    const time = timeInput.value;
    const detail = detailInput.value.trim();
    const priority = priorityInput.value;

    if (!task) {
      alert("Task name cannot be empty!");
      return;
    }

    const newTodo = {
      id: Date.now(),
      task,
      date,
      time,
      detail,
      priority,
      status: "pending",
    };

    todos.push(newTodo);
    saveTodos();
    renderTodo();

    taskInput.value = "";
    dateInput.value = "";
    timeInput.value = "";
    detailInput.value = "";
    priorityInput.value = "Low";
  }

  function deleteTodo(id) {
    todos = todos.filter((todo) => todo.id !== id);
    saveTodos();
    renderTodo();
  }

  function deleteAll() {
    if (todos.length === 0) {
      alert("No tasks to delete!");
      return;
    }
    if (confirm("Are you sure you want to delete all tasks?")) {
      todos = [];
      saveTodos();
      renderTodo();
    }
  }

  function getNextStatusLabel(status) {
    if (status === "pending") return "Start";
    if (status === "onProgress") return "Complete";
    if (status === "complete") return "Reset";
    return "Change";
  }

  function getStatusColorClass(status) {
    if (status === "pending") return "btn-blue";
    if (status === "onProgress") return "btn-yellow";
    if (status === "complete") return "btn-green";
    return "";
  }

  function changeStatus(id) {
    todos = todos.map((todo) => {
      if (todo.id === id) {
        if (todo.status === "pending") todo.status = "onProgress";
        else if (todo.status === "onProgress") todo.status = "complete";
        else todo.status = "pending";
      }
      return todo;
    });
    saveTodos();
    renderTodo();
  }

  function saveTodos() {
    localStorage.setItem("todos", JSON.stringify(todos));
  }

  function renderTodo() {
    const search = searchInput.value.toLowerCase();
    const filter = filterSelect.value;
    const sort = sortSelect.value;

    todoList.innerHTML = "";

    let filteredTodos = todos.filter((todo) => {
      const matchesSearch = todo.task.toLowerCase().includes(search);
      const matchesFilter = filter === "all" || todo.status === filter;
      return matchesSearch && matchesFilter;
    });

    if (sort === "date") {
      filteredTodos.sort((a, b) => {
        if (!a.date) return 1;
        if (!b.date) return -1;
        return new Date(a.date) - new Date(b.date);
      });
    } else if (sort === "priority") {
      const priorityOrder = { High: 1, Medium: 2, Low: 3 };
      filteredTodos.sort((a, b) => {
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      });
    }

    filteredTodos.forEach((todo) => {
      const div = document.createElement("div");
      div.className = `todo-item ${todo.status} ${todo.priority.toLowerCase()}`;

      div.innerHTML = `
        <div class="todo-text">
          <strong>${todo.task}</strong>
          <small>${todo.date ? todo.date : "-"} ${
        todo.time ? todo.time : ""
      }</small>
          <p>${todo.detail || ""}</p>
          <span class="priority-tag">${todo.priority}</span>
          <em>Status: ${todo.status}</em>
        </div>
        <div class="btn-group">
          <button class="status-btn ${getStatusColorClass(todo.status)}">
            ${getNextStatusLabel(todo.status)}
          </button>
          <button class="delete-btn">Delete</button>
        </div>
      `;

      div.querySelector(".status-btn").addEventListener("click", (e) => {
        e.stopPropagation();
        changeStatus(todo.id);
      });

      div.querySelector(".delete-btn").addEventListener("click", (e) => {
        e.stopPropagation();
        deleteTodo(todo.id);
      });

      todoList.appendChild(div);
    });
  }

  renderTodo();
});
