async function sendRequest(url, method, data) {
    const options = {
        method: method,
        headers: { "Content-Type": "application/json" }
    };

    if (data) {
        options.body = JSON.stringify(data);
    }

    const response = await fetch(url, options);
    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "The request could not be completed.");
    }

    return result;
}

function showMessage(element, text, isSuccess) {
    element.textContent = text;
    element.classList.toggle("success", isSuccess);
}

const loginForm = document.getElementById("loginForm");
if (loginForm) {
    loginForm.addEventListener("submit", async function(event) {
        event.preventDefault();
        const message = document.getElementById("loginMessage");
        showMessage(message, "", false);

        try {
            await sendRequest("/api/auth/login", "POST", {
                email: loginForm.elements.email.value,
                password: loginForm.elements.password.value
            });
            window.location.assign("/dashboard");
        } catch (error) {
            showMessage(message, error.message, false);
        }
    });
}

const registerForm = document.getElementById("registerForm");
if (registerForm) {
    registerForm.addEventListener("submit", async function(event) {
        event.preventDefault();
        const message = document.getElementById("registerMessage");
        showMessage(message, "", false);

        const password = registerForm.elements.password.value;
        if (password.length < 8 || !/\d/.test(password)) {
            showMessage(message, "Password must be at least 8 characters and contain a number.", false);
            return;
        }

        try {
            const result = await sendRequest("/api/auth/register", "POST", {
                fullName: registerForm.elements.fullName.value,
                email: registerForm.elements.email.value,
                password: password
            });
            registerForm.reset();
            showMessage(message, result.message + " Go to the login page to sign in.", true);
        } catch (error) {
            showMessage(message, error.message, false);
        }
    });
}

const welcomeMessage = document.getElementById("welcomeMessage");
if (welcomeMessage) {
    async function loadDashboard() {
        try {
            const result = await sendRequest("/api/auth/me", "GET");
            welcomeMessage.textContent = "Welcome, " + result.user.fullName + "!";
        } catch (error) {
            if (error.message === "Please log in to continue.") {
                window.location.replace("/index.html");
                return;
            }

            showMessage(document.getElementById("dashboardMessage"), error.message, false);
        }
    }

    loadDashboard();

    document.getElementById("logoutButton").addEventListener("click", async function() {
        const button = this;
        button.disabled = true;

        try {
            await sendRequest("/api/auth/logout", "POST");
            window.location.replace("/index.html");
        } catch (error) {
            button.disabled = false;
            showMessage(document.getElementById("dashboardMessage"), error.message, false);
        }
    });
}
