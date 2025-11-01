document.addEventListener("DOMContentLoaded", () => {
  let todos = JSON.parse(localStorage.getItem("todos")) || [];

  // Ambil elemen DOM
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

  // Event listeners
  addBtn.addEventListener("click", addTodo);
  deleteAllBtn.addEventListener("click", deleteAll);
  searchInput.addEventListener("input", renderTodo);
  filterSelect.addEventListener("change", renderTodo);
  sortSelect.addEventListener("change", renderTodo);

  // Tambah task baru
  function addTodo() {
    const task = taskInput.value.trim();
    const date = dateInput.value;
    const time = timeInput.value;
    const detail = detailInput.value.trim();
    const priority = priorityInput.value;

    // Validasi wajib isi nama task
    if (!task) {
      showAlert("Please enter a task name first!");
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

    // Reset form
    taskInput.value = "";
    dateInput.value = "";
    timeInput.value = "";
    detailInput.value = "";
    priorityInput.value = "Low";
  }

  // Alert manis (bukan browser default)
  function showAlert(message) {
    const alertBox = document.createElement("div");
    alertBox.className = "alert-box";
    alertBox.textContent = message;
    document.body.appendChild(alertBox);

    setTimeout(() => {
      alertBox.classList.add("show");
    }, 10);

    setTimeout(() => {
      alertBox.classList.remove("show");
      setTimeout(() => alertBox.remove(), 300);
    }, 2500);
  }

  // Hapus task
  function deleteTodo(id) {
    todos = todos.filter((todo) => todo.id !== id);
    saveTodos();
    renderTodo();
  }

  // Hapus semua task
  function deleteAll() {
    if (todos.length === 0) {
      showAlert("No tasks to delete!");
      return;
    }
    if (confirm("Are you sure you want to delete all tasks?")) {
      todos = [];
      saveTodos();
      renderTodo();
    }
  }

  // Label tombol status
  function getNextStatusLabel(status) {
    if (status === "pending") return "Start";
    if (status === "onProgress") return "Complete";
    if (status === "complete") return "Reset";
    return "Change";
  }

  // Warna tombol status
  function getStatusColorClass(status) {
    if (status === "pending") return "btn-blue";
    if (status === "onProgress") return "btn-yellow";
    if (status === "complete") return "btn-green";
    return "";
  }

  // Ubah status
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

  // Deteksi overdue
  function isOverdue(todo) {
    if (!todo.date) return false;
    const now = new Date();
    const due = new Date(todo.date + (todo.time ? "T" + todo.time : "T23:59"));
    return now > due && todo.status !== "complete";
  }

  // Simpan ke localStorage
  function saveTodos() {
    localStorage.setItem("todos", JSON.stringify(todos));
  }

  // Render tampilan task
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

    // Urutan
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

    // Tampilkan semua task
    filteredTodos.forEach((todo) => {
      const div = document.createElement("div");
      let overdueClass = isOverdue(todo) ? "overdue" : "";
      div.className = `todo-item ${
        todo.status
      } ${todo.priority.toLowerCase()} ${overdueClass}`;

      div.innerHTML = `
        <div class="todo-text ${todo.status === "complete" ? "completed" : ""}">
          <strong>${todo.task}</strong>
          <small>${todo.date ? todo.date : "-"} ${
        todo.time ? todo.time : ""
      }</small>
          <p>${todo.detail || ""}</p>
          <span class="priority-tag">${todo.priority}</span>
          ${
            isOverdue(todo) ? '<span class="overdue-text">⚠ Overdue</span>' : ""
          }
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
