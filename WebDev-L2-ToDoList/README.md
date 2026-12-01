# My To-Do List

A beginner-friendly to-do list built with HTML, CSS, and vanilla JavaScript. No frameworks or external libraries are required.

## Features

- Add tasks using the button or Enter key; empty tasks are not accepted.
- View pending and completed tasks in separate lists with live counts.
- Mark tasks complete or move them back to pending.
- Edit task text inline, or cancel an edit.
- Delete tasks from either list.
- See when each task was added and, when completed, when it was completed.
- Keep tasks after a refresh with browser `localStorage`.
- See a helpful message when either list is empty.
- Use the responsive layout on desktop and mobile screens.

## Run the app

Open `index.html` in a web browser. For more consistent `localStorage` behavior, especially during development, serve this folder from a local web server (for example, with the Live Server extension in Visual Studio Code) and open its local URL.

## Project files

- `index.html` — page structure and task list sections.
- `style.css` — styling and responsive layout.
- `script.js` — task actions, list rendering, counts, timestamps, and local storage.

Tasks are stored in the browser for the page's origin. Clearing browser site data removes saved tasks.