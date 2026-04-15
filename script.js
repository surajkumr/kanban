// 1. Selectors
const columns = document.querySelectorAll(".task-column");
const modal = document.querySelector(".modal");
const modalBg = document.querySelector(".modal .bg");
const toggleModalBtn = document.querySelector("#toggle-modal");
const addTaskBtn = document.querySelector("#add-new-task");

let dragElement = null;

// 2. The Core Functions
function updateState() {
    let tasksData = {};

    columns.forEach((col) => {
        const tasks = col.querySelectorAll(".task");
        const countDisplay = col.querySelector(".right"); // Targets your 'Count' div
        
        // Update the UI Count
        if (countDisplay) countDisplay.innerText = tasks.length;

        // Prepare data for LocalStorage
        tasksData[col.id] = Array.from(tasks).map(t => ({
            title: t.querySelector("h2").innerText,
            desc: t.querySelector("p").innerText
        }));
    });

    localStorage.setItem("kanban-tasks", JSON.stringify(tasksData));
}

function createTaskElement(title, desc) {
    const div = document.createElement("div");
    div.className = "task";
    div.draggable = true;
    div.innerHTML = `
        <h2>${title}</h2>
        <p>${desc}</p>
        <button class="delete-btn">Delete</button>
    `;

    // Events for this specific task
    div.addEventListener("dragstart", () => {
        dragElement = div;
        setTimeout(() => div.style.display = "none", 0);
    });

    div.addEventListener("dragend", () => {
        div.style.display = "block";
        dragElement = null;
    });

    div.querySelector(".delete-btn").addEventListener("click", () => {
        div.remove();
        updateState();
    });

    return div;
}

// 3. Initialization Logic
function init() {
    // Load saved data
    const saved = localStorage.getItem("kanban-tasks");
    if (saved) {
        const data = JSON.parse(saved);
        Object.keys(data).forEach(colId => {
            const column = document.getElementById(colId);
            if (column) {
                data[colId].forEach(task => {
                    column.appendChild(createTaskElement(task.title, task.desc));
                });
            }
        });
    }

    // Setup Column Listeners
    columns.forEach(col => {
        col.addEventListener("dragover", e => e.preventDefault());
        col.addEventListener("dragenter", () => col.classList.add("hover-over"));
        col.addEventListener("dragleave", () => col.classList.remove("hover-over"));
        col.addEventListener("drop", () => {
            col.classList.remove("hover-over");
            if (dragElement) {
                col.appendChild(dragElement);
                updateState();
            }
        });
    });

    updateState(); // Initial count sync
}

// 4. Modal & Interaction Events
toggleModalBtn.addEventListener("click", () => modal.classList.add("active"));
modalBg.addEventListener("click", () => modal.classList.remove("active"));

addTaskBtn.addEventListener("click", () => {
    const titleInput = document.querySelector("#task-title-input");
    const descInput = document.querySelector("#task-desc-input");

    if (titleInput.value.trim()) {
        const todoCol = document.getElementById("todo");
        todoCol.appendChild(createTaskElement(titleInput.value, descInput.value));
        
        updateState();
        
        titleInput.value = "";
        descInput.value = "";
        modal.classList.remove("active");
    }
});

// Start the app
init(); 