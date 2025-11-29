const { contextBridge, ipcRenderer } = require('electron');
const fs = require('fs');
const path = require('path');

const data_dir = path.join(__dirname, 'data');
const data_path = path.join(data_dir, 'data.json');

if (!fs.existsSync(data_dir)) {
  fs.mkdirSync(data_dir, { recursive: true });
}

if (!fs.existsSync(data_path)) {
  fs.writeFileSync(data_path, JSON.stringify({ pomodoros: 0, tasks: [] }, null, 2));
}

contextBridge.exposeInMainWorld('api', {
  minimize: () => ipcRenderer.send('minimize_window'),
  close: () => ipcRenderer.send('close_window'),
  read_data: () => JSON.parse(fs.readFileSync(data_path, 'utf-8')),
  write_data: (data) => fs.writeFileSync(data_path, JSON.stringify(data, null, 2))
});
