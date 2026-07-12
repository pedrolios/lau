const { app, BrowserWindow, ipcMain } = require('electron');
const { autoUpdater } = require('electron-updater');
const path = require('path');

// Optimización: Limitar el uso de memoria RAM del launcher
app.commandLine.appendSwitch('js-flags', '--max-old-space-size=256');
app.disableHardwareAcceleration(); // Mantiene la estabilidad

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 720,
    icon: path.join(__dirname, 'icon.ico'),
    minWidth: 1024,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      backgroundThrottling: true // Optimiza recursos cuando el launcher está en 2do plano
    },
    autoHideMenuBar: true,
    show: false, // Lo ocultamos hasta que esté listo para el efecto cinematic
    backgroundColor: '#05060a'
  });

  mainWindow.loadFile('index.html');

  // Transición Cinematic Fade: Mostrar solo cuando el contenido haya cargado
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    // Iniciar chequeo de actualizaciones al abrir
    autoUpdater.checkForUpdatesAndNotify(); 
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// Eventos del Auto-Updater para enviarlos al HTML
autoUpdater.on('update-available', () => {
  mainWindow.webContents.send('update_status', 'Actualización encontrada. Descargando...');
});
autoUpdater.on('update-downloaded', () => {
  mainWindow.webContents.send('update_status', 'Actualización lista. Reiniciando...');
  setTimeout(() => autoUpdater.quitAndInstall(), 3000);
});