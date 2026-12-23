const { app, BrowserWindow, ipcMain, screen } = require("electron");
const path = require("node:path");
let win,
  normalBounds,
  compact = false;
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on("second-instance", () => {
    if (win) {
      win.restore();
      win.focus();
    }
  });
  app.whenReady().then(() => {
    win = new BrowserWindow({
      width: 1250,
      height: 850,
      minWidth: 360,
      minHeight: 550,
      backgroundColor: "#f8f7f2",
      autoHideMenuBar: true,
      title: "Тихий лес",
      webPreferences: {
        preload: path.join(__dirname, "preload.cjs"),
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
        backgroundThrottling: false,
      },
    });
    win.loadFile("index.html");
    win.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
    win.webContents.on("will-navigate", (e) => e.preventDefault());
    ipcMain.handle("displays", () =>
      screen
        .getAllDisplays()
        .map((d, i) => ({
          id: d.id,
          label: `Экран ${i + 1} · ${d.size.width} × ${d.size.height}`,
        })),
    );
    ipcMain.handle("window", (_e, action, value) => {
      if (action === "pin") {
        win.setAlwaysOnTop(Boolean(value));
        return win.isAlwaysOnTop();
      }
      if (action === "compact") {
        compact = Boolean(value);
        if (compact) {
          normalBounds = win.getBounds();
          win.setSize(390, 650);
        } else if (normalBounds) win.setBounds(normalBounds);
        return compact;
      }
      if (action === "monitor") {
        const d = screen.getAllDisplays().find((d) => d.id === Number(value));
        if (d) {
          const b = win.getBounds();
          win.setBounds({
            x: d.workArea.x + 24,
            y: d.workArea.y + 24,
            width: Math.min(b.width, d.workArea.width - 48),
            height: Math.min(b.height, d.workArea.height - 48),
          });
        }
      }
    });
  });
  app.on("window-all-closed", () => app.quit());
}
