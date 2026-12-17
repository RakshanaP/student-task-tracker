```javascript
// ======================================
// 1. SUPABASE CONNECTION
// ======================================

const SUPABASE_URL = "https://votkchpyidlegdlxjjim.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
    "sb_publishable_Z0mntDOM4kuG6SOKGEKFNw_n0T6w-jN";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);


// ======================================
// 2. TASK DATA
// ======================================

let tasks = JSON.parse(localStorage.getItem("myTasks")) || [];

let userId = localStorage.getItem("trackerUserId");

if (!userId) {
    userId = crypto.randomUUID();
    localStorage.setItem("trackerUserId", userId);
}


// ======================================
// 3. ELEMENTS
// ======================================

const authSection = document.getElementById("authSection");
const trackerSection = document.getElementById("trackerSection");
const authMessage = document.getElementById("authMessage");


// ======================================
// 4. SIGN UP
// ======================================

async function signUp() {
    const email = document.getElementById("authEmail").value.trim();
    const password = document.getElementById("authPassword").value;

    if (!email || !password) {
        authMessage.textContent = "Please enter email and password.";
        return;
    }

    if (password.length < 8) {
        authMessage.textContent = "Password must be at least 8 characters.";
        return;
    }

    authMessage.textContent = "Creating your account...";

    try {
        const { data, error } = await supabaseClient.auth.signUp({
            email,
            password
        });

        if (error) throw error;

        if (data.session) {
            authMessage.textContent = "Account created successfully!";
            await checkLogin();
        } else {
            authMessage.textContent =
                "Account created! Please check your email to confirm your account.";
        }

    } catch (error) {
        authMessage.textContent = error.message;
        console.error("Signup error:", error);
    }
}


// ======================================
// 5. LOGIN
// ======================================

async function signIn() {
    const email = document.getElementById("authEmail").value.trim();
    const password = document.getElementById("authPassword").value;

    if (!email || !password) {
        authMessage.textContent = "Please enter email and password.";
        return;
    }

    authMessage.textContent = "Logging in...";

    try {
        const { error } = await supabaseClient.auth.signInWithPassword({
            email,
            password
        });

        if (error) throw error;

        authMessage.textContent = "Login successful!";
        await checkLogin();

    } catch (error) {
        authMessage.textContent = error.message;
        console.error("Login error:", error);
    }
}


// ======================================
// 6. LOGOUT
// ======================================

async function signOut() {
    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        alert(error.message);
        return;
    }

    authSection.hidden = false;
    trackerSection.hidden = true;
    authMessage.textContent = "Logged out successfully.";
}


// ======================================
// 7. CHECK LOGIN
// ======================================

async function checkLogin() {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error) {
        console.error(error);
        return;
    }

    if (data.session) {
        authSection.hidden = true;
        trackerSection.hidden = false;

        document.getElementById("welcomeUser").textContent =
            "Welcome, " + data.session.user.email + " 💜";

        displayTasks();
        checkDueDateReminders();

    } else {
        authSection.hidden = false;
        trackerSection.hidden = true;
    }
}


// ======================================
// 8. SAVE TASKS
// ======================================

function saveTasks() {
    localStorage.setItem("myTasks", JSON.stringify(tasks));
}


// ======================================
// 9. DISPLAY TASKS
// ======================================

function displayTasks() {
    const taskList = document.getElementById("taskList");

    if (!taskList) return;

    const filter = document.getElementById("taskFilter").value;

    const searchText =
        document.getElementById("searchInput").value.toLowerCase();

    taskList.innerHTML = "";

    const filteredTasks = tasks.filter(task => {
        const matchesSearch =
            task.title.toLowerCase().includes(searchText);

        const matchesFilter =
            filter === "all" ||
            (filter === "completed" && task.completed) ||
            (filter === "pending" && !task.completed);

        return matchesSearch && matchesFilter;
    });

    filteredTasks.forEach(task => {
        const li = document
