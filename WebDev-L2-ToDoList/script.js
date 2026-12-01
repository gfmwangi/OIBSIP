const taskInput = document.getElementById("taskInput");
const addButton = document.getElementById("addButton");
const pendingTaskList = document.getElementById("pendingTaskList");
const completedTaskList = document.getElementById("completedTaskList");
const pendingCount = document.getElementById("pendingCount");
const completedCount = document.getElementById("completedCount");
const storageKey = "todoTasks";

let tasks = JSON.parse(localStorage.getItem(storageKey) || "[]");
let editingTaskIndex = null;

tasks.forEach(function(task) {
    if (!task.createdAt) {
        task.createdAt = new Date().toISOString();
    }

    if (typeof task.completedAt === "undefined") {
        task.completedAt = task.completed ? task.createdAt : null;
    }
});

function saveTasks() {
    localStorage.setItem(storageKey, JSON.stringify(tasks));
}

function updateCounters() {
    pendingCount.textContent = tasks.filter(function(task) {
        return !task.completed;
    }).length;
    completedCount.textContent = tasks.filter(function(task) {
        return task.completed;
    }).length;
}

function createTaskTimestamp(label, date) {
    const timestamp = document.createElement("time");
    timestamp.classList.add("task-timestamp");
    timestamp.dateTime = date;
    timestamp.textContent = label + " " + new Date(date).toLocaleString();
    return timestamp;
}

function renderTask(task, index) {
    const listItem = document.createElement("li");
    const actions = document.createElement("div");
    actions.classList.add("task-actions");
    const details = document.createElement("div");
    details.classList.add("task-details");

    if (editingTaskIndex === index) {
        const editInput = document.createElement("input");
        editInput.type = "text";
        editInput.value = task.text;
        editInput.classList.add("task-edit-input");
        editInput.setAttribute("aria-label", "Edit task");

        const saveButton = document.createElement("button");
        saveButton.type = "button";
        saveButton.textContent = "Save";
        saveButton.addEventListener("click", function() {
            const editedText = editInput.value.trim();

            if (editedText === "") {
                alert("A task cannot be empty.");
                return;
            }

            task.text = editedText;
            editingTaskIndex = null;
            saveAndRender();
        });

        const cancelButton = document.createElement("button");
        cancelButton.type = "button";
        cancelButton.textContent = "Cancel";
        cancelButton.addEventListener("click", function() {
            editingTaskIndex = null;
            renderTasks();
        });

        editInput.addEventListener("keydown", function(event) {
            if (event.key === "Enter") {
                saveButton.click();
            } else if (event.key === "Escape") {
                cancelButton.click();
            }
        });

        details.appendChild(editInput);
        actions.appendChild(saveButton);
        actions.appendChild(cancelButton);
    } else {
        const taskName = document.createElement("span");
        taskName.textContent = task.text;
        taskName.classList.add("task-name");

        if (task.completed) {
            taskName.classList.add("completed");
        }

        details.appendChild(taskName);
        details.appendChild(createTaskTimestamp("Added:", task.createdAt));

        if (task.completedAt) {
            details.appendChild(createTaskTimestamp("Completed:", task.completedAt));
        }

        const completeButton = document.createElement("button");
        completeButton.type = "button";
        completeButton.textContent = task.completed ? "Mark Pending" : "Mark Complete";
        completeButton.setAttribute(
            "aria-label",
            task.completed ? "Mark " + task.text + " as pending" : "Complete " + task.text
        );
        completeButton.addEventListener("click", function() {
            task.completed = !task.completed;
            task.completedAt = task.completed ? new Date().toISOString() : null;
            saveAndRender();
        });

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.textContent = "Edit";
        editButton.setAttribute("aria-label", "Edit " + task.text);
        editButton.addEventListener("click", function() {
            editingTaskIndex = index;
            renderTasks();
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Delete";
        deleteButton.setAttribute("aria-label", "Delete " + task.text);
        deleteButton.addEventListener("click", function() {
            tasks.splice(index, 1);
            editingTaskIndex = null;
            saveAndRender();
        });

        actions.appendChild(completeButton);
        actions.appendChild(editButton);
        actions.appendChild(deleteButton);
    }

    listItem.appendChild(details);
    listItem.appendChild(actions);
    return listItem;
}

function renderList(list, matchingTasks, emptyMessage) {
    list.innerHTML = "";

    if (matchingTasks.length === 0) {
        const emptyItem = document.createElement("li");
        emptyItem.classList.add("empty-message");
        emptyItem.textContent = emptyMessage;
        list.appendChild(emptyItem);
        return;
    }

    matchingTasks.forEach(function(item) {
        list.appendChild(renderTask(item.task, item.index));
    });
}

function renderTasks() {
    const pendingTasks = [];
    const completedTasks = [];

    tasks.forEach(function(task, index) {
        const taskWithIndex = { task: task, index: index };
        if (task.completed) {
            completedTasks.push(taskWithIndex);
        } else {
            pendingTasks.push(taskWithIndex);
        }
    });

    renderList(pendingTaskList, pendingTasks, "No pending tasks. Add one above!");
    renderList(completedTaskList, completedTasks, "No completed tasks yet.");
    updateCounters();
}

function saveAndRender() {
    saveTasks();
    renderTasks();
}

function addTask() {
    const taskText = taskInput.value.trim();

    if (taskText === "") {
        alert("Please enter a task!");
        return;
    }

    tasks.push({
        text: taskText,
        completed: false,
        createdAt: new Date().toISOString(),
        completedAt: null
    });

    taskInput.value = "";
    editingTaskIndex = null;
    saveAndRender();
}

addButton.addEventListener("click", addTask);
taskInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        addTask();
    }
});

saveTasks();
renderTasks();
