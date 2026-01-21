const { app, BrowserWindow, Menu, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
const nodemailer = require('nodemailer');

// Load environment variables from .env file
require('dotenv').config();

let mainWindow;
const TENANTS_FILE = path.join(os.homedir(), 'Documents', 'Invoices', 'tenants.json');

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false
    }
  });

  mainWindow.loadFile('index.html');
  
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    mainWindow.webContents.openDevTools();
  });
  
  mainWindow.webContents.on('crashed', () => {
    console.error('WebContents crashed');
  });
}

app.on('ready', createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});

// Handle folder creation and file saving
ipcMain.handle('save-invoice', async (event, data) => {
  try {
    const documentsPath = path.join(os.homedir(), 'Documents', 'Invoices');
    const now = new Date();
    const monthYear = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const apartmentFolder = `apartment_${data.apartment}`;
    
    const fullPath = path.join(documentsPath, monthYear, apartmentFolder);
    
    // Create directories if they don't exist
    if (!fs.existsSync(fullPath)) {
      fs.mkdirSync(fullPath, { recursive: true });
    }
    
    const fileName = `${data.tenantName}_${now.getTime()}`;
    const filePath = path.join(fullPath, fileName);
    
    return {
      success: true,
      path: fullPath,
      fileName: fileName,
      fullPath: filePath
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
});

ipcMain.handle('open-folder', async (event, folderPath) => {
  try {
    const { shell } = require('electron');
    shell.openPath(folderPath);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('get-invoices-path', async (event) => {
  try {
    const documentsPath = path.join(os.homedir(), 'Documents', 'Invoices');
    const now = new Date();
    const monthYear = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    return path.join(documentsPath, monthYear);
  } catch (error) {
    return null;
  }
});

// Tenant management handlers
ipcMain.handle('load-tenants', async (event) => {
  try {
    const invoicesPath = path.join(os.homedir(), 'Documents', 'Invoices');
    if (!fs.existsSync(invoicesPath)) {
      fs.mkdirSync(invoicesPath, { recursive: true });
    }

    if (fs.existsSync(TENANTS_FILE)) {
      const data = fs.readFileSync(TENANTS_FILE, 'utf8');
      return { tenants: JSON.parse(data) };
    }
    return { tenants: [] };
  } catch (error) {
    console.error('Error loading tenants:', error);
    return { tenants: [], error: error.message };
  }
});

ipcMain.handle('save-tenant', async (event, tenant) => {
  try {
    const invoicesPath = path.join(os.homedir(), 'Documents', 'Invoices');
    if (!fs.existsSync(invoicesPath)) {
      fs.mkdirSync(invoicesPath, { recursive: true });
    }

    let tenants = [];
    if (fs.existsSync(TENANTS_FILE)) {
      const data = fs.readFileSync(TENANTS_FILE, 'utf8');
      tenants = JSON.parse(data);
    }

    // Add new tenant
    tenants.push(tenant);
    fs.writeFileSync(TENANTS_FILE, JSON.stringify(tenants, null, 2));
    return { success: true };
  } catch (error) {
    console.error('Error saving tenant:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('delete-tenant', async (event, tenantId) => {
  try {
    let tenants = [];
    if (fs.existsSync(TENANTS_FILE)) {
      const data = fs.readFileSync(TENANTS_FILE, 'utf8');
      tenants = JSON.parse(data);
    }

    tenants = tenants.filter(t => t.id !== tenantId);
    fs.writeFileSync(TENANTS_FILE, JSON.stringify(tenants, null, 2));
    return { success: true };
  } catch (error) {
    console.error('Error deleting tenant:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('update-tenant', async (event, tenant) => {
  try {
    let tenants = [];
    if (fs.existsSync(TENANTS_FILE)) {
      const data = fs.readFileSync(TENANTS_FILE, 'utf8');
      tenants = JSON.parse(data);
    }

    // Find and update tenant
    const index = tenants.findIndex(t => t.id === tenant.id);
    if (index !== -1) {
      tenants[index] = tenant;
      fs.writeFileSync(TENANTS_FILE, JSON.stringify(tenants, null, 2));
      return { success: true };
    }
    return { success: false, error: 'Tenant not found' };
  } catch (error) {
    console.error('Error updating tenant:', error);
    return { success: false, error: error.message };
  }
});

// Email handler
ipcMain.handle('send-email', async (event, data) => {
  try {
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;

    if (!smtpUser || !smtpPass || smtpUser === 'your-email@gmail.com') {
      return {
        success: false,
        error: 'Email credentials not configured. Please set up SMTP_USER and SMTP_PASS in your .env file. See EMAIL_SETUP.md for instructions.'
      };
    }

    // Create transporter - using Gmail SMTP service
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 587,
      secure: false,
      auth: {
        user: smtpUser,
        pass: smtpPass
      }
    });

    // Convert base64 image to buffer
    const imageBuffer = Buffer.from(data.imageData.split(',')[1], 'base64');

    const mailOptions = {
      from: smtpUser,
      to: data.tenantEmail,
      subject: `Invoice for ${data.apartment} - ${data.tenantName}`,
      html: `
        <h2>Invoice</h2>
        <p><strong>Tenant:</strong> ${data.tenantName}</p>
        <p><strong>Location:</strong> ${data.apartment}</p>
        <p><strong>Bill Date:</strong> ${data.billDate}</p>
        <p><strong>Total Amount Due:</strong> ₱${data.total.toFixed(2)}</p>
        <p>Please see attached invoice.</p>
      `,
      attachments: [
        {
          filename: data.fileName,
          content: imageBuffer,
          contentType: 'image/png'
        }
      ]
    };

    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error('Error sending email:', error);
    return { success: false, error: error.message };
  }
});
