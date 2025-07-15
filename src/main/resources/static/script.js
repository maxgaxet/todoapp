document.addEventListener("DOMContentLoaded", () => {
    const taskList = document.getElementById("taskList");
    const taskInput = document.getElementById("taskInput");
    const addTaskBtn = document.getElementById("addTaskBtn");
    const filterButtons = document.querySelectorAll(".filters button");

    let currentFilter = "all";

    const API_URL = "http://localhost:8080/api/tasks";

    const fetchTasks = async () => {
        try {
            const res = await fetch(API_URL);
            const tasks = await res.json();
            renderTasks(tasks);
        } catch (err) {
            console.error("Error fetching tasks:", err);
        }
    };

    const renderTasks = (tasks) => {
        taskList.innerHTML = "";

        const filtered = tasks.filter(task => {
            if (currentFilter === "completed") return task.completed;
            if (currentFilter === "pending") return !task.completed;
            return true;
        });

        filtered.forEach(task => {
            const li = document.createElement("li");
            li.className = task.completed ? "completed" : "";

            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.checked = task.completed;
            checkbox.addEventListener("change", () => updateTask(task.id, task.title, checkbox.checked));

            const span = document.createElement("span");
            span.textContent = task.title;

            const delBtn = document.createElement("button");
            delBtn.textContent = "✖";
            delBtn.addEventListener("click", () => deleteTask(task.id));

            li.appendChild(checkbox);
            li.appendChild(span);
            li.appendChild(delBtn);

            taskList.appendChild(li);
        });
    };

    const addTask = async () => {
        const title = taskInput.value.trim();
        if (!title) return;

        try {
            await fetch(API_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title })
            });
            taskInput.value = "";
            fetchTasks();
        } catch (err) {
            console.error("Error adding task:", err);
        }
    };

    const deleteTask = async (id) => {
        try {
            await fetch(`${API_URL}/${id}`, { method: "DELETE" });
            fetchTasks();
        } catch (err) {
            console.error("Error deleting task:", err);
        }
    };

    const updateTask = async (id, title, completed) => {
        try {
            await fetch(`${API_URL}/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title, completed })
            });
            fetchTasks();
        } catch (err) {
            console.error("Error updating task:", err);
        }
    };

    addTaskBtn.addEventListener("click", addTask);

    filterButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            currentFilter = btn.id;
            filterButtons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            fetchTasks();
        });
    });

    fetchTasks();
});
