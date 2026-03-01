const { app, BrowserWindow, ipcMain, screen } = require('electron')
const path = require('path')

let win

function createWindow() {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize

  win = new BrowserWindow({
    width: 320,
    height: 480,
    x: width - 340,
    y: height - 510,
    frame: false,          // sem barra nativa — usamos a nossa customizada
    transparent: true,     // fundo transparente para o modal flutuar
    alwaysOnTop: true,     // sempre na frente
    resizable: false,
    skipTaskbar: false,
    hasShadow: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  win.loadFile('index.html')

  // Mantém always-on-top em todos os workspaces
  win.setAlwaysOnTop(true, 'screen-saver')
  win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: false })
}

app.whenReady().then(createWindow)

app.on('window-all-closed', () => app.quit())

// IPC: controles da janela vindos do renderer
ipcMain.on('window-close',    () => app.quit())
ipcMain.on('window-minimize', () => win.minimize())
ipcMain.on('window-maximize', () => {
  win.isMaximized() ? win.unmaximize() : win.maximize()
})

// Arraste da janela
ipcMain.on('window-drag-start', () => {
  // handled via CSS -webkit-app-region
})
