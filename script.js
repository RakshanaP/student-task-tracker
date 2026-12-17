```javascript
// ==================================
// SUPABASE CONNECTION
// ==================================

const SUPABASE_URL = "https://votkchpyidlegdlxjjim.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
    "sb_publishable_Z0mntDOM4kuG6SOKGEKFNw_n0T6w-jN";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);


// ==================================
// TASK DATA
// ==================================

let tasks = JSON.parse(localStorage.getItem("myTasks")) || [];

let userId = localStorage.getItem("trackerUserId");

if (!userId) {
    userId = crypto.randomUUID();
    localStorage.setItem("trackerUserId", userId);
}


// ==================================
// SIGN UP
// ==================================

window.signUp = async function() {
    const email = document.getElementById("authEmail").value.trim();
    const password = document.getElementById("authPassword").value;
    const message = document.getElementById("authMessage");

    if (!email || !password) {
        message.textContent = "Please enter your email and password.";
        return;
    }

    if (password.length < 8) {
        message.textContent = "Password must contain at least 8 characters.";
        return;
    }

    message.textContent = "Creating your account...";

    try {
        const { data, error } = await supabaseClient.auth.signUp({
            email,
            password
        });

        if (error) throw error;

        if (data.session) {
            message.textContent = "Account created successfully! 💜";
            await checkLogin();
        } else {
            message.textContent =
                "Account created! Please check your email and confirm your account.";
        }

    } catch (error) {
        message.textContent = error.message;
        console.error("Signup error:", error);
    }
};


// ==================================
// SIGN IN
// ==================================

window.signIn = async function() {
    const email = document.getElementById("authEmail").value.trim();
    const password = document.getElementById("authPassword").value;
    const message = document.getElementById("authMessage");

    if (!email || !password) {
        message.textContent = "Please enter your email and password.";
        return;
    }

    message.textContent = "Logging in...";

    try {
        const { error } = await supabaseClient.auth.signInWithPassword({
            email,
            password
        });

        if (error) throw error;

        message.textContent = "Login successful! 💜";
        await checkLogin();

    } catch (error) {
        message.textContent = error.message;
        console.error("Login error:", error);
    }
};


// ==================================
// SIGN OUT
// ==================================

window.signOut = async function() {
    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        alert(error.message);
        return;
    }

    document.getElementById("authSection").hidden = false;
    document.getElementById("trackerSection").hidden = true;
};


// ==================================
// CHECK LOGIN
// ==================================

async function checkLogin() {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error) {
        console.error(error);
        return;
    }

    const session = data.session;

    if (session) {
        document.getElementById("authSection").hidden = true;
        document.getElementById("trackerSection").hidden = false;

        document.getElementById("welcomeUser").textContent =
            "Welcome, " + session.user.email + " 💜";

        displayTasks();
        checkDueDateReminders();

    } else {
        document.getElementById("authSection").hidden = false;
        document.getElementById("trackerSection").hidden = true;
    }
}


// ==================================
// SAVE TASKS
// ==================================

function saveTasks() {
    localStorage.setItem("myTasks", JSON.stringify(tasks));
}


// ==================================
// DISPLAY TASKS
// ==================================

function displayTasks() {
    const taskList = document.getElementById("taskList");

    if (!taskList) return;

    const filter = document.getElementById("taskFilter").value;
    const searchText =
        document.get
