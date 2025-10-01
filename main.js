const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const fs = require("fs");

const TASKS_FILE = path.join(__dirname, "tasks.json");

// Bikin window utama
function createWindow() {
  const win = new BrowserWindow({
    width: 500,
    height: 600,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
  });

  win.loadFile("index.html");
}

// Event saat Electron siap
app.whenReady().then(createWindow);

// Handler load-tasks
ipcMain.handle("load-tasks", async () => {
  try {
    if (!fs.existsSync(TASKS_FILE)) {
      fs.writeFileSync(TASKS_FILE, "[]"); // kalau belum ada, buat kosong
    }
    const data = fs.readFileSync(TASKS_FILE);
    return JSON.parse(data);
  } catch (err) {
    console.error("Error load tasks:", err);
    return [];
  }
});

// Handler save-tasks
ipcMain.handle("save-tasks", async (event, tasks) => {
  try {
    fs.writeFileSync(TASKS_FILE, JSON.stringify(tasks, null, 2));
    return true;
  } catch (err) {
    console.error("Error save tasks:", err);
    return false;
  }
});
