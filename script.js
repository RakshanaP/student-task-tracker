alert("My JavaScript file is connected!");
let tasks = JSON.parse(localStorage.getItem("myTasks")) || [];

function saveTasks() {
    localStorage.setItem("myTasks", JSON.stringify(tasks));
}

function displayTasks() {
    const taskList = document.getElementById("taskList");
    const filter = document.getElementById("taskFilter").value;
    const searchText = document.getElementById("searchInput").value.toLowerCase();

    taskList.innerHTML = "";

    tasks.forEach(function(task, index) {
        if (filter === "Pending" && task.completed) return;
        if (filter === "Completed" && !task.completed) return;

        if (
            !["All", "Pending", "Completed"].includes(filter) &&
            task.category !== filter
        ) return;

        if (!task.text.toLowerCase().includes(searchText)) return;

        const li = document.createElement("li");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        checkbox.onchange = function() {
            tasks[index].completed = checkbox.checked;
            saveTasks();
            displayTasks();
        };

        const span = document.createElement("span");
        span.textContent =
            task.text + " [" + (task.category || "Uncategorized") + "]" +
            " - Due: " + (task.dueDate || "Not set");

        if (task.completed) li.classList.add("completed");

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const editBtn = document.createElement("button");
        editBtn.textContent = "✏️";
        editBtn.title = "Edit task";

        editBtn.onclick = function() {
            const newText = prompt("Edit your task:", task.text);

            if (newText !== null && newText.trim() !== "") {
                tasks[index].text = newText.trim();
                saveTasks();
                displayTasks();
            }
        };

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "🗑";
        deleteBtn.title = "Delete task";
        deleteBtn.className = "delete-button";

        deleteBtn.onclick = function() {
            if (confirm("Are you sure you want to delete this task?")) {
                tasks.splice(index, 1);
                saveTasks();
                displayTasks();
            }
        };

        actions.appendChild(editBtn);
        actions.appendChild(deleteBtn);

        li.appendChild(checkbox);
        li.appendChild(span);
        li.appendChild(actions);

        taskList.appendChild(li);
    });

    if (taskList.children.length === 0) {
        const message = document.createElement("li");
        message.className = "empty-message";
        message.textContent = "✨ No tasks found. Add a new task!";
        taskList.appendChild(message);
    }

    updateStats();
}

function addTask() {
    const input = document.getElementById("taskInput");
    const category = document.getElementById("taskCategory");
    const date = document.getElementById("taskDate");

    const task = input.value.trim();

    if (task === "") {
        alert("Please enter a task!");
        input.focus();
        return;
    }

    tasks.push({
        text: task,
        category: category.value,
        dueDate: date.value,
        completed: false
    });

    saveTasks();

    input.value = "";
    date.value = "";

    document.getElementById("taskFilter").value = "All";
    document.getElementById("searchInput").value = "";

    displayTasks();
    input.focus();
}

function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = total - completed;

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("completedTasks").textContent = completed;
    document.getElementById("pendingTasks").textContent = pending;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("progressText").textContent =
        percentage + "% Completed";

    document.getElementById("progressFill").style.width =
        percentage + "%";
}

// Three-dot menu
const menuButton = document.getElementById("menuButton");
const dropdownMenu = document.getElementById("dropdownMenu");

menuButton.addEventListener("click", function(event) {
    event.stopPropagation();

    const isOpen = dropdownMenu.classList.toggle("show");
    menuButton.setAttribute("aria-expanded", isOpen);
});

document.addEventListener("click", function(event) {
    if (!event.target.closest(".menu-wrapper")) {
        dropdownMenu.classList.remove("show");
        menuButton.setAttribute("aria-expanded", "false");
    }
});

document.addEventListener("keydown", function(event) {
    if (event.key === "Escape") {
        dropdownMenu.classList.remove("show");
        menuButton.setAttribute("aria-expanded", "false");
    }
});

// Menu options
dropdownMenu.addEventListener("click", function(event) {
    const action = event.target.dataset.action;
    if (!action) return;

    dropdownMenu.classList.remove("show");
    menuButton.setAttribute("aria-expanded", "false");

    if (action === "add") {
        document.getElementById("taskInput").focus();
    }

    if (action === "search") {
        document.getElementById("searchInput").focus();
    }

    if (action === "filter") {
        document.getElementById("taskFilter").focus();
    }

    if (action === "calendar") {
        document.getElementById("taskDate").focus();
    }

    if (action === "progress") {
        document.getElementById("progressSection").scrollIntoView({
            behavior: "smooth"
        });
    }

    if (action === "settings") {
        document.body.classList.toggle("compact-mode");
        alert("Compact layout " +
            (document.body.classList.contains("compact-mode")
                ? "enabled!" : "disabled!"));
    }

    if (action === "about") {
        alert("Student Task Tracker\n\nOrganize your tasks, track your progress and achieve your goals!");
    }
});

// Connect controls
document.getElementById("addTaskButton").addEventListener("click", addTask);

document.getElementById("taskFilter").addEventListener("change", displayTasks);

document.getElementById("searchInput").addEventListener("input", displayTasks);

document.getElementById("taskInput").addEventListener("keydown", function(event) {
    if (event.key === "Enter") addTask();
});

// Gentle due-date notifications
function checkDueDateReminders() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    const dueTomorrow = [];
    const overdue = [];

    tasks.forEach(task => {
        if (task.completed || !task.dueDate) return;

        const dueDate = new Date(task.dueDate + "T00:00:00");

        if (dueDate.getTime() === tomorrow.getTime()) {
            dueTomorrow.push(task);
        } else if (dueDate < today) {
            overdue.push(task);
        }
    });

    const messages = [];

    if (dueTomorrow.length > 0) {
        messages.push(
            `🔔 Gentle reminder! ${dueTomorrow.length} task(s) are due tomorrow. You've got this!`
        );
    }

    if (overdue.length > 0) {
        messages.push(
            `💜 A little reminder: ${overdue.length} task(s) are past their due date. You can update them whenever you're ready.`
        );
    }

    if (messages.length > 0) {
        showReminder(messages.join(" "));
    }
}

// Display a gentle notification
function showReminder(message) {
    let notification = document.getElementById("taskReminder");

    if (!notification) {
        notification = document.createElement("div");
        notification.id = "taskReminder";

        notification.style.cssText = `
            position: fixed;
            bottom: 25px;
            right: 25px;
            max-width: 350px;
            padding: 18px;
            background: #eee5ff;
            color: #513878;
            border-radius: 14px;
            box-shadow: 0 5px 20px #0002;
            z-index: 9999;
            font-size: 14px;
        `;

        document.body.appendChild(notification);
    }

    notification.textContent = message;

    setTimeout(() => {
        notification.remove();
    }, 7000);
}
alert("JavaScript is working!");
checkDueDateReminders();

// Load saved tasks
displayTasks();
