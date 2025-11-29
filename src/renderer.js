const { ipcRenderer } = require('electron');
const fs = require('fs');
const path = require('path');
const dataPath = path.join(__dirname, 'data', 'data.json');

let data = { completedCount: 0, tasks: [] };
try {
    if (fs.existsSync(dataPath)) {
        const jsonData = fs.readFileSync(dataPath, 'utf-8');
        data = JSON.parse(jsonData);
    } else {
        fs.mkdirSync(path.join(__dirname, 'data'), { recursive: true });
        fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
    }
} catch (err) {
    console.error('Error reading or initializing data file:', err);
}

const timerDisplayEl = document.getElementById('timer_display');
const completedCountEl = document.getElementById('completed_count');
const startPauseBtn = document.getElementById('start_pause_btn');
const resetBtn = document.getElementById('reset_btn');
const newTaskInput = document.getElementById('new_task_input');
const addTaskBtn = document.getElementById('add_task_btn');
const tasksListEl = document.getElementById('tasks_list');
const minimizeBtn = document.getElementById('minimize_btn');
const closeBtn = document.getElementById('close_btn');

completedCountEl.textContent = "Pomodoros Completed: " + data.completedCount;

const initialDuration = 30 * 60;
let timeLeft = initialDuration;
let timerInterval = null;
let isRunning = false;

function updateTimerDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    timerDisplayEl.textContent = String(minutes).padStart(2, '0') + ':' + String(seconds).padStart(2, '0');
}

updateTimerDisplay();
function saveData() {
    try {
        fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
    } catch (err) {
        console.error('Error writing data file:', err);
    }
}

function renderTasks() {
    tasksListEl.innerHTML = '';
    data.tasks.forEach((task, index) => {
        const li = document.createElement('li');
        const taskText = document.createElement('span');
        taskText.textContent = task;
        const delBtn = document.createElement('button');
        delBtn.textContent = '×';
        delBtn.className = 'delete_btn';
        delBtn.addEventListener('click', () => {
            data.tasks.splice(index, 1);
            saveData();
            renderTasks();
        });
        li.appendChild(taskText);
        li.appendChild(delBtn);
        tasksListEl.appendChild(li);
    });
}

renderTasks();
startPauseBtn.addEventListener('click', () => {
    if (!isRunning) {
        if (timeLeft <= 0) {
            timeLeft = initialDuration;
        }
        timerInterval = setInterval(() => {
            timeLeft--;
            if (timeLeft <= 0) {
                clearInterval(timerInterval);
                timerInterval = null;
                isRunning = false;
                timeLeft = 0;
                updateTimerDisplay();
                data.completedCount++;
                completedCountEl.textContent = "Pomodoros Completed: " + data.completedCount;
                saveData();
                startPauseBtn.textContent = "Start";
            } else {
                updateTimerDisplay();
            }
        }, 1000);
        isRunning = true;
        startPauseBtn.textContent = "Pause";
    } else {
        clearInterval(timerInterval);
        timerInterval = null;
        isRunning = false;
        startPauseBtn.textContent = "Resume";
    }
});

resetBtn.addEventListener('click', () => {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
    isRunning = false;
    timeLeft = initialDuration;
    updateTimerDisplay();
    startPauseBtn.textContent = "Start";
});

addTaskBtn.addEventListener('click', () => {
    const taskText = newTaskInput.value.trim();
    if (taskText) {
        data.tasks.push(taskText);
        saveData();
        newTaskInput.value = '';
        renderTasks();
        newTaskInput.focus();
    }
});

minimizeBtn.addEventListener('click', () => {
    ipcRenderer.send('window:minimize');
});
closeBtn.addEventListener('click', () => {
    ipcRenderer.send('window:close');
});