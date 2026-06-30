import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('electronAPI', {
  getMenuItems: () => ipcRenderer.invoke('get-menu-items'),
  updateDiscount: (id: string, type: string | null, value: number | null) => ipcRenderer.invoke('update-discount', id, type, value),
  saveInvoice: (invoice: any) => ipcRenderer.invoke('save-invoice', invoice),
  printReceipt: (htmlContent: string) => ipcRenderer.invoke('print-receipt', htmlContent)
})
