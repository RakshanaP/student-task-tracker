const SUPABASE_URL = "https://votkchpyidlegdlxjjim.supabase.co";

const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_Z0mntDOM4kuG6SOKGEKFNw_n0T6w-jN";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);
// Create a unique ID for this browser
let userId = localStorage.getItem("trackerUserId");

if (!userId) {
    userId = crypto.randomUUID();
    localStorage.setItem("trackerUserId", userId);
}

// Load saved tasks
let tasks = JSON.parse(localStorage.getItem("myTasks")) || [];

// Save tasks
function saveTasks() {
    localStorage.setItem("myTasks", JSON.stringify(tasks));
}

// Display tasks
function displayTasks() {
    const taskList = document.getElementById("taskList");
    taskList.innerHTML = "";

    const filter = document.getElementById("taskFilter").value;
    const searchText = document
        .getElementById("searchInput")
        .value.toLowerCase();

    tasks.forEach(function(task, index) {
        if (filter !== "All" && task.category !== filter) return;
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

        span.textContent = task.text +
            " [" + (task.category || "Uncategorized") + "]" +
            " - Due: " + (task.dueDate || "Not set");

        if (task.completed) {
            li.classList.add("completed");
        }

        const deleteBtn = document.createElement("button");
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

    if (taskList.children.length === 0) {
        const message = document.createElement("p");

        message.textContent =
            "✨ No tasks found! Add a new task to get started.";

        message.classList.add("empty-message");
        taskList.appendChild(message);
    }

    updateStats();
}

// Add new task
function addTask() {
    const input = document.getElementById("taskInput");
    const category = document.getElementById("taskCategory");
    const date = document.getElementById("taskDate");

    const task = input.value.trim();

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
    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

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

// Send notification to this user's subscribed devices
async function sendTaskReminder(message) {
    try {
        const response = await fetch(
            "https://student-task-tracker-server.onrender.com/send-notification",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    userId: userId,
                    title: "Student Task Tracker 💜",
                    body: message
                })
            }
        );

        if (!response.ok) {
            throw new Error("Notification sending failed");
        }

        console.log("Task reminder sent successfully!");

    } catch (error) {
        console.error("Reminder error:", error);
    }
}

// Check due-date reminders
function checkDueDateReminders() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    let dueTomorrow = 0;
    let overdue = 0;

    tasks.forEach(task => {
        if (task.completed || !task.dueDate) return;

        const dueDate = new Date(task.dueDate + "T00:00:00");

        if (dueDate.getTime() === tomorrow.getTime()) {
            dueTomorrow++;
        } else if (dueDate < today) {
            overdue++;
        }
    });

    if (dueTomorrow > 0) {
        const message =
            dueTomorrow + " task(s) are due tomorrow. You've got this!";

        showReminder("🔔 " + message);
        sendTaskReminder(message);

    } else if (overdue > 0) {
        const message =
            overdue + " task(s) are overdue. Update them whenever you're ready.";

        showReminder("💜 " + message);
        sendTaskReminder(message);
    }
}

// Show on-page reminder
function showReminder(message) {
    const notification = document.createElement("div");

    notification.textContent = message;

    notification.style.cssText =
        "position:fixed;bottom:25px;right:25px;" +
        "padding:18px;background:#eee5ff;color:#513878;" +
        "border-radius:14px;z-index:9999;box-shadow:0 5px 20px #0002;";

    document.body.appendChild(notification);

    setTimeout(() => notification.remove(), 7000);
}

// Enable push notifications
window.enablePushNotifications = async function() {

    if (!("serviceWorker" in navigator) ||
        !("PushManager" in window)) {

        alert("Push notifications are not supported in this browser.");
        return;
    }

    try {
        const registration = await navigator.serviceWorker.register(
            "/student-task-tracker/service-worker.js"
        );

        await navigator.serviceWorker.ready;

        const permission = await Notification.requestPermission();

        if (permission !== "granted") {
            alert("Please allow notifications in browser settings.");
            return;
        }

        let subscription =
            await registration.pushManager.getSubscription();

        if (!subscription) {
            subscription = await registration.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey:
                    "BMcIYb2z449tlXnUne9AtLw7o8DVQ7EoYYR8XRM2laPGgHDyx_8jT4X13LvLq-CMGMs-MEeP_MfdAAA8kuOfOE"
            });
        }

        // Convert subscription into plain JSON
        const subscriptionData = subscription.toJSON();

        console.log("Subscription data:", subscriptionData);

        // Send subscription to backend
        const response = await fetch(
            "https://student-task-tracker-server.onrender.com/subscribe",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    subscription: subscriptionData,
                    userId: userId
                })
            }
        );

        const result = await response.json();

        console.log("Server response:", response.status, result);

        if (!response.ok) {
            throw new Error(result.error || "Subscription failed");
        }

        alert("Device subscribed successfully! 💜");

    } catch (error) {
        console.error("Notification error:", error);

        alert(
            "Could not enable notifications: " + error.message
        );
    }
};

// Load tasks when website opens
displayTasks();
checkDueDateReminders();
