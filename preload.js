const { contextBridge, ipcRenderer } = require('electron');

console.log('preload.js loaded');

try {
  // Expose protected methods that allow the renderer process to use
  // the ipcRenderer without exposing the entire object
  contextBridge.exposeInMainWorld('electronAPI', {
    saveInvoice: (data) => {
      console.log('preload: calling save-invoice with', data);
      return ipcRenderer.invoke('save-invoice', data);
    },
    openFolder: (folderPath) => {
      console.log('preload: calling open-folder with', folderPath);
      return ipcRenderer.invoke('open-folder', folderPath);
    },
    getInvoicesPath: () => {
      console.log('preload: calling get-invoices-path');
      return ipcRenderer.invoke('get-invoices-path');
    },
    loadTenants: () => {
      console.log('preload: calling load-tenants');
      return ipcRenderer.invoke('load-tenants');
    },
    saveTenant: (tenant) => {
      console.log('preload: calling save-tenant with', tenant);
      return ipcRenderer.invoke('save-tenant', tenant);
    },
    updateTenant: (tenant) => {
      console.log('preload: calling update-tenant with', tenant);
      return ipcRenderer.invoke('update-tenant', tenant);
    },
    deleteTenant: (tenantId) => {
      console.log('preload: calling delete-tenant with', tenantId);
      return ipcRenderer.invoke('delete-tenant', tenantId);
    },
    sendEmail: (data) => {
      console.log('preload: calling send-email');
      return ipcRenderer.invoke('send-email', data);
    }
  });
  
  console.log('electronAPI exposed successfully');
} catch (error) {
  console.error('Error exposing electronAPI:', error);
}


