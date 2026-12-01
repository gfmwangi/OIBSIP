# Login Authentication System

A beginner-friendly full-stack registration and login application built for the Oasis Infobyte Web Development and Designing Level 2 internship. It uses server-side sessions and stores users in a local SQLite database.

## Features

- Register with a full name, email address, and password.
- Validate required fields, email format, and password requirements (at least 8 characters and one number).
- Reject duplicate email addresses.
- Hash passwords with bcryptjs; plain-text passwords are never saved.
- Log in with a generic error for incorrect credentials.
- Protect the dashboard and display the signed-in user's name.
- Log out and destroy the server-side session.
- Keep registered accounts in SQLite across server restarts.
- Use a responsive interface with clear validation and feedback.

## Technologies

- HTML5, CSS3, and vanilla JavaScript
- Node.js and Express.js
- Node's built-in `node:sqlite` module
- bcryptjs, express-session, and dotenv

## Requirements

- Node.js 22.13.0 or newer (for the built-in SQLite module)
- npm

## Install and run

1. Open a terminal in this project folder.
2. Install the listed packages:

   ```sh
   npm install
   ```

3. Copy `.env.example` to `.env`. Replace `SESSION_SECRET` with a random value of at least 32 characters. Generate one with:

   ```sh
   node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
   ```

4. Start the server:

   ```sh
   npm start
   ```

   For development with automatic restarts, use `npm run dev`.

5. Open `http://localhost:3000` in your browser. The SQLite database and `users` table are created automatically on first startup.

Run the automated tests with `npm test`.

## Project structure

```text
WebDev-L2-LoginAuthentication/
|-- database/
|   `-- database.js          # Opens SQLite and creates the users table
|-- middleware/
|   `-- authMiddleware.js    # Protects dashboard routes
|-- public/
|   |-- dashboard.html       # Authenticated user's dashboard
|   |-- index.html           # Login form
|   |-- register.html        # Registration form
|   |-- script.js            # Form requests and dashboard interactions
|   `-- style.css            # Responsive application styles
|-- routes/
|   `-- auth.js              # Registration, login, session, and logout endpoints
|-- test/
|   `-- auth.test.js         # Authentication and persistence integration test
|-- .env.example             # Environment variable template (no real secret)
|-- .gitignore               # Excludes secrets, dependencies, and database files
|-- package.json             # Dependencies and npm scripts
`-- server.js                # Express application and server
```

## Basic security notes

- Passwords are hashed with bcryptjs before being inserted into SQLite.
- All database values are passed using prepared statements.
- Login errors do not reveal whether the email or password was incorrect.
- The session secret is read from `.env`, which is excluded from Git.
- The session cookie is HTTP-only, SameSite=Lax, expires after one hour, and is marked Secure in production.
- The session ID is regenerated after successful login, and logout destroys the server-side session.
- This learning project uses express-session's in-memory session store. Use a persistent session store and HTTPS before deploying a production application.

