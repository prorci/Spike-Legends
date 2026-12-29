const { app, BrowserWindow, Menu, dialog } = require('electron');
const { autoUpdater } = require('electron-updater');
const path = require('path');

// El sonido y la música arrancan sin necesidad de hacer clic antes
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

// Busca una versión nueva en GitHub, la descarga y pregunta antes de instalarla
function buscarActualizaciones(win) {
  if (!app.isPackaged) return;
  autoUpdater.on('update-downloaded', async (info) => {
    const { response } = await dialog.showMessageBox(win, {
      type: 'info',
      buttons: ['Reiniciar ahora', 'Más tarde'],
      cancelId: 1,
      message: `La versión ${info.version} de SPIKE LEGENDS está lista.`,
      detail: 'Si eliges "Más tarde", se instalará al cerrar el juego.'
    });
    if (response === 0) autoUpdater.quitAndInstall();
  });
  autoUpdater.on('error', (e) => console.error(e));
  autoUpdater.checkForUpdates().catch(() => {});
}

function crearVentana() {
  const win = new BrowserWindow({
    title: 'SPIKE LEGENDS',
    width: 1280,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    backgroundColor: '#0f2233',
    icon: path.join(__dirname, 'build', 'icon.ico'),
    show: false,
    fullscreen: true,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  win.loadFile(path.join(__dirname, 'src', 'index.html'));
  win.once('ready-to-show', () => { win.show(); });
  // F11: pantalla completa
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type === 'keyDown' && input.key === 'F11') {
      win.setFullScreen(!win.isFullScreen());
      e.preventDefault();
    }
  });
  buscarActualizaciones(win);
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    const win = BrowserWindow.getAllWindows()[0];
    if (win) { if (win.isMinimized()) win.restore(); win.focus(); }
  });
  app.whenReady().then(() => {
    Menu.setApplicationMenu(null); // sin menú: Ctrl+W ya no cierra el juego
    crearVentana();
  });
  app.on('window-all-closed', () => app.quit());
}
