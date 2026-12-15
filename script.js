
let tasks = JSON.parse(localStorage.getItem("myTasks")) || [];

// Save tasks
function saveTasks() {
    localStorage.setItem("myTasks", JSON.stringify(tasks));
}

// Display tasks
function displayTasks() {

    let taskList = document.getElementById("taskList");
    taskList.innerHTML = "";

    let filter = document.getElementById("taskFilter").value;

    let searchText = document
        .getElementById("searchInput")
        .value.toLowerCase();

    tasks.forEach(function(task, index) {

        if (filter !== "All" && task.category !== filter) {
            return;
        }

        if (!task.text.toLowerCase().includes(searchText)) {
            return;
        }

        let li = document.createElement("li");

        let checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        checkbox.onchange = function() {
            tasks[index].completed = checkbox.checked;
            saveTasks();
            displayTasks();
        };

        let span = document.createElement("span");

        span.textContent = task.text +
            " [" + (task.category || "Uncategorized") + "]" +
            " - Due: " + (task.dueDate || "Not set");

        if (task.completed) {
            li.classList.add("completed");
        }

        let deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";

        deleteBtn.onclick = function() {
            tasks.splice(index, 1);
            saveTasks();
            displayTasks();
        };

        li.appendChild(checkbox);
        li.appendChild(span);
        li.appendChild(deleteBtn);

        taskList.appendChild(li);
    });


    // Show message when no tasks are available
    if (taskList.children.length === 0) {
        let message = document.createElement("p");

        message.textContent = "✨ No tasks found! Add a new task to get started.";

        message.classList.add("empty-message");

        taskList.appendChild(message);
    }

    updateStats();

}

// Add new task
function addTask() {

    let input = document.getElementById("taskInput");
    let category = document.getElementById("taskCategory");
    let date = document.getElementById("taskDate");

    let task = input.value.trim();

    if (task === "") {
        alert("Please enter a task!");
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

    displayTasks();
}

// Update statistics and progress
function updateStats() {

    let total = tasks.length;

    let completed = tasks.filter(
        task => task.completed
    ).length;

    let pending = total - completed;

    document.getElementById("totalTasks").textContent = total;

    document.getElementById("completedTasks").textContent = completed;

    document.getElementById("pendingTasks").textContent = pending;

    let percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("progressText").textContent =
        percentage + "% Completed";

    document.getElementById("progressFill").style.width =
        percentage + "%";
}

// Load tasks when website opens
displayTasks();
