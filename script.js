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
// LOGIN AND SIGNUP
// ==================================

async function signUp() {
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
            email: email,
            password: password
        });

        if (error) throw error;

        if (data.session) {
            message.textContent = "Account created successfully!";
            await checkLogin();
        } else {
            message.textContent =
                "Account created! Please check your email and confirm your account before logging in.";
        }

    } catch (error) {
        message.textContent = error.message;
    }
}


async function signIn() {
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
            email: email,
            password: password
        });

        if (error) throw error;

        message.textContent = "Login successful!";
        await checkLogin();

    } catch (error) {
        message.textContent = error.message;
    }
}


async function signOut() {
    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        alert(error.message);
        return;
    }

    document.getElementById("authSection").hidden = false;
    document.getElementById("trackerSection").hidden = true;
    document.getElementById("authMessage").textContent =
        "You have logged out successfully.";
}


async function checkLogin() {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error) {
        console.error(error);
        return;
    }

    const session = data.session;

    if (session) {
        document.getElementById("authSection").hidden = true;
        document.getElementById("trackerSection").hidden =
