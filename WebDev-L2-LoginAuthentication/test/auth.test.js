const assert = require("node:assert/strict");
const bcrypt = require("bcryptjs");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { test } = require("node:test");

const testDirectory = fs.mkdtempSync(path.join(os.tmpdir(), "login-auth-test-"));
process.env.DATABASE_PATH = path.join(testDirectory, "test-users.sqlite");
process.env.SESSION_SECRET = "test-session-secret-with-more-than-32-characters";
process.env.NODE_ENV = "test";

function loadApplication() {
    delete require.cache[require.resolve("../server")];
    delete require.cache[require.resolve("../routes/auth")];
    delete require.cache[require.resolve("../database/database")];

    return {
        app: require("../server"),
        database: require("../database/database")
    };
}

async function startServer(app) {
    const server = app.listen(0);
    await new Promise(function(resolve) {
        server.once("listening", resolve);
    });

    return {
        server: server,
        baseUrl: "http://127.0.0.1:" + server.address().port
    };
}

async function stopServer(server) {
    server.closeAllConnections();
    await new Promise(function(resolve, reject) {
        server.close(function(error) {
            if (error) {
                reject(error);
            } else {
                resolve();
            }
        });
    });
}

async function postJson(baseUrl, route, data, cookie) {
    const headers = { "Content-Type": "application/json" };
    if (cookie) {
        headers.Cookie = cookie;
    }

    return fetch(baseUrl + route, {
        method: "POST",
        headers: headers,
        body: JSON.stringify(data)
    });
}

test("registration, login, protected dashboard, logout, and SQLite persistence", async function() {
    let { app, database } = loadApplication();
    let runningServer = await startServer(app);

    try {
        const protectedPage = await fetch(runningServer.baseUrl + "/dashboard");
        assert.equal(protectedPage.status, 200);
        assert.equal(protectedPage.url.endsWith("/index.html"), true);

        const invalidRegistration = await postJson(runningServer.baseUrl, "/api/auth/register", {
            fullName: "",
            email: "not-an-email",
            password: "short"
        });
        assert.equal(invalidRegistration.status, 400);

        const passwordWithoutNumber = await postJson(runningServer.baseUrl, "/api/auth/register", {
            fullName: "Test User",
            email: "test@example.com",
            password: "longpassword"
        });
        assert.equal(passwordWithoutNumber.status, 400);

        const account = {
            fullName: "Test User",
            email: "Test@example.com",
            password: "correct1password"
        };
        const registration = await postJson(runningServer.baseUrl, "/api/auth/register", account);
        assert.equal(registration.status, 201);

        const savedUser = database.prepare(
            "SELECT id, full_name, email, password_hash, created_at FROM users WHERE email = ?"
        ).get("test@example.com");
        assert.ok(savedUser);
        assert.equal(savedUser.full_name, "Test User");
        assert.equal(savedUser.password_hash === account.password, false);
        assert.equal(await bcrypt.compare(account.password, savedUser.password_hash), true);
        assert.ok(savedUser.created_at);

        const duplicateRegistration = await postJson(runningServer.baseUrl, "/api/auth/register", {
            ...account,
            email: account.email.toLowerCase()
        });
        assert.equal(duplicateRegistration.status, 409);

        const invalidLogin = await postJson(runningServer.baseUrl, "/api/auth/login", {
            email: account.email,
            password: "incorrect1password"
        });
        assert.equal(invalidLogin.status, 401);
        assert.deepEqual(await invalidLogin.json(), {
            message: "Email or password is incorrect."
        });

        const successfulLogin = await postJson(runningServer.baseUrl, "/api/auth/login", {
            email: account.email,
            password: account.password
        });
        assert.equal(successfulLogin.status, 200);
        const sessionCookie = successfulLogin.headers.get("set-cookie");
        assert.ok(sessionCookie);
        assert.match(sessionCookie, /HttpOnly/i);
        assert.match(sessionCookie, /SameSite=Lax/i);
        const cookie = sessionCookie.split(";")[0];

        const dashboardResponse = await fetch(runningServer.baseUrl + "/dashboard", {
            headers: { Cookie: cookie },
            redirect: "manual"
        });
        assert.equal(dashboardResponse.status, 200);
        assert.match(await dashboardResponse.text(), /Welcome|Loading your dashboard/);

        const profileResponse = await fetch(runningServer.baseUrl + "/api/auth/me", {
            headers: { Cookie: cookie }
        });
        assert.equal(profileResponse.status, 200);
        const profile = await profileResponse.json();
        assert.equal(profile.user.fullName, "Test User");
        assert.equal(Object.hasOwn(profile.user, "password_hash"), false);

        const logoutResponse = await postJson(
            runningServer.baseUrl,
            "/api/auth/logout",
            {},
            cookie
        );
        assert.equal(logoutResponse.status, 200);

        const afterLogout = await fetch(runningServer.baseUrl + "/dashboard", {
            headers: { Cookie: cookie },
            redirect: "manual"
        });
        assert.equal(afterLogout.status, 302);
        assert.equal(afterLogout.headers.get("location"), "/index.html");

        await stopServer(runningServer.server);
        database.close();

        // Reopening the app against the same SQLite file simulates a server restart.
        ({ app, database } = loadApplication());
        runningServer = await startServer(app);
        const loginAfterRestart = await postJson(runningServer.baseUrl, "/api/auth/login", {
            email: account.email,
            password: account.password
        });
        assert.equal(loginAfterRestart.status, 200);
    } finally {
        if (runningServer.server.listening) {
            await stopServer(runningServer.server);
        }

        database.close();
        fs.rmSync(testDirectory, { recursive: true, force: true });
    }
});
