const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("desktop", {
  window: (action, value) => ipcRenderer.invoke("window", action, value),
  displays: () => ipcRenderer.invoke("displays"),
});
