import { app, BrowserWindow, ipcMain } from 'electron'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'

// @ts-ignore
global.__filename = fileURLToPath(import.meta.url)
// @ts-ignore
global.__dirname = path.dirname(global.__filename)

let mainWindow: BrowserWindow | null = null
let printWindow: BrowserWindow | null = null
let db: any = null

const seedData = [
  { "id": "HB-01", "name": "Old-School Hot Chocolate", "price": 190, "category": "Hot Brews & Mountain Elixirs (The Warmers)", "description": "Thick cocoa topped with melted house-made marshmallows." },
  { "id": "HB-02", "name": "Himalayan Spiced Cortado", "price": 140, "category": "Hot Brews & Mountain Elixirs (The Warmers)", "description": "Double espresso shot cut with warm milk infused with local hill spices." },
  { "id": "HB-03", "name": "Sea Salt Caramel Latte", "price": 170, "category": "Hot Brews & Mountain Elixirs (The Warmers)", "description": "Rich espresso, steamed milk, house-made salted caramel." },
  { "id": "HB-04", "name": "Landour Fog Earl Grey", "price": 130, "category": "Hot Brews & Mountain Elixirs (The Warmers)", "description": "Earl grey tea steeped with vanilla syrup and velvety steamed milk." },
  { "id": "HB-05", "name": "Cinnamon Hazelnut Cappuccino", "price": 160, "category": "Hot Brews & Mountain Elixirs (The Warmers)", "description": "Classic frothy cappuccino dusted with freshly ground hill cinnamon." },
  { "id": "HB-06", "name": "Classic Mountain Kahwa", "price": 120, "category": "Hot Brews & Mountain Elixirs (The Warmers)", "description": "Green tea leaves brewed with saffron, almonds, and local honey." },
  { "id": "CS-01", "name": "Nitro Espresso Tonic", "price": 190, "category": "Cold Brews & Craft Shakes (The Chillers)", "description": "Cold brew layered on fizzing premium tonic water with a twist of orange peel." },
  { "id": "CS-02", "name": "Roasted Banana & Nutella Shake", "price": 220, "category": "Cold Brews & Craft Shakes (The Chillers)", "description": "Thick gourmet milkshake blended with fire-roasted hill bananas." },
  { "id": "CS-03", "name": "Wild Berry & Mint Shrub", "price": 160, "category": "Cold Brews & Craft Shakes (The Chillers)", "description": "Muddled wild forest berries, apple cider reduction, and soda over crushed ice." },
  { "id": "CS-04", "name": "Smoked Vanilla Cold Coffee", "price": 180, "category": "Cold Brews & Craft Shakes (The Chillers)", "description": "Slow-dripped cold brew blended with house vanilla bean ice cream." },
  { "id": "CS-05", "name": "Green Apple Peach Iced Tea", "price": 140, "category": "Cold Brews & Craft Shakes (The Chillers)", "description": "Crisp, refreshing hand-shaken mountain tea base." },
  { "id": "AK-01", "name": "Truffle Butter Maggi", "price": 130, "category": "High-Altitude Soul Comforts (The Alpine Kitchen)", "description": "Elevated hill comfort noodles tossed in local herbs and premium white truffle butter." },
  { "id": "AK-02", "name": "Smoked Cheese & Mushroom Maggi", "price": 160, "category": "High-Altitude Soul Comforts (The Alpine Kitchen)", "description": "Maggi elevated with local wild mushrooms and a heavy blanket of smoked mountain gouda." },
  { "id": "AK-03", "name": "Kasauli Chicken Soupy Ramen", "price": 280, "category": "High-Altitude Soul Comforts (The Alpine Kitchen)", "description": "Deep, rich bone broth with hand-pulled chicken, soft egg, and chili oil." },
  { "id": "AK-04", "name": "Thukpa Supreme (Veg)", "price": 210, "category": "High-Altitude Soul Comforts (The Alpine Kitchen)", "description": "Traditional Tibetan noodle soup packed with fresh alpine greens and ginger broth." },
  { "id": "DS-01", "name": "Chili Garlic Cheese Momos (Veg)", "price": 180, "category": "Gourmet Himalayan Dim Sum (The Steamer)", "description": "Steamed dumplings stuffed with local greens, processed cheese, and fiery chili oil." },
  { "id": "DS-02", "name": "Juicy Butter Chicken Momos", "price": 220, "category": "Gourmet Himalayan Dim Sum (The Steamer)", "description": "Hand-folded momos stuffed with smoky charcoal-grilled tandoori chicken." },
  { "id": "DS-03", "name": "Schezwan Pan-Fried Momos", "price": 190, "category": "Gourmet Himalayan Dim Sum (The Steamer)", "description": "Crispy pan-seared vegetable dumplings tossed in an aromatic, spicy glaze." },
  { "id": "AR-01", "name": "Landour Bakery Bacon & Cheese Sourdough", "price": 320, "category": "Artisanal Crusts & Sandwiches (The Toastie)", "description": "Crispy bacon, melted aged cheddar, and house relish on thick wood-fired sourdough." },
  { "id": "AR-02", "name": "Pesto Avocado & Feta Panini", "price": 290, "category": "Artisanal Crusts & Sandwiches (The Toastie)", "description": "Freshly crushed avocado, sun-dried tomatoes, house pesto, and creamy feta." },
  { "id": "AR-03", "name": "Pulled Butter Chicken Burger", "price": 260, "category": "Artisanal Crusts & Sandwiches (The Toastie)", "description": "Overnight slow-cooked chicken shred inside a toasted brioche bun with peri-peri fries." },
  { "id": "AR-04", "name": "Truffle Fries with Parmesan Dust", "price": 180, "category": "Artisanal Crusts & Sandwiches (The Toastie)", "description": "Crispy golden hand-cut wedges tossed in truffle oil and sharp cheese." },
  { "id": "AR-05", "name": "Peri-Peri Loaded Fries", "price": 190, "category": "Artisanal Crusts & Sandwiches (The Toastie)", "description": "Spiced fries loaded with liquid yellow cheddar and chopped jalapeños." },
  { "id": "PZ-01", "name": "The Wild Mushroom & Truffle Pizza", "price": 390, "category": "Wood-Fired Slices (The Pizzeria)", "description": "White base pizza topped with locally foraged mushrooms, mozzarella, and truffle glaze." },
  { "id": "PZ-02", "name": "Classic Mountain Margherita", "price": 320, "category": "Wood-Fired Slices (The Pizzeria)", "description": "Thin crust, rich San Marzano tomato reduction, fresh basil leaves, and bocconcini cheese." },
  { "id": "PZ-03", "name": "Hot Honey Pepperoni Pizza", "price": 440, "category": "Wood-Fired Slices (The Pizzeria)", "description": "Premium spicy pepperoni slices finished with a heavy drizzle of local hot honey." },
  { "id": "PZ-04", "name": "Smoky BBQ Chicken & Jalapeño Pizza", "price": 410, "category": "Wood-Fired Slices (The Pizzeria)", "description": "Charred hickory BBQ chicken chunks, red onions, and fiery jalapeños." },
  { "id": "BK-01", "name": "Landour Orange Almond Cake", "price": 180, "category": "Forest Sweet Ends (The Bakery)", "description": "Moist, zesty citrus sponge cake baked with ground almond meal." },
  { "id": "BK-02", "name": "Sizzling Walnut Brownie Skillet", "price": 210, "category": "Forest Sweet Ends (The Bakery)", "description": "Gooey dark chocolate walnut brownie served screaming hot with vanilla bean gelato." },
  { "id": "BK-03", "name": "New York Styled Blueberry Cheesecake", "price": 240, "category": "Forest Sweet Ends (The Bakery)", "description": "Creamy, dense baked cheesecake topped with locally sourced wild blueberry compote." },
  { "id": "BK-04", "name": "Banana Nutella Pancake Stack", "price": 190, "category": "Forest Sweet Ends (The Bakery)", "description": "Three fluffy buttermilk pancakes layered with premium hazelnut spread and banana coins." },
  { "id": "BK-05", "name": "Cinnamon Sugar Churros", "price": 160, "category": "Forest Sweet Ends (The Bakery)", "description": "Deep-fried Spanish dough pastries served with a warm, spicy dark chocolate dipping pot." },
  { "id": "BK-06", "name": "Classic Butter Croissant", "price": 130, "category": "Forest Sweet Ends (The Bakery)", "description": "Flaky, multi-layered French pastry laminated with pure premium butter." }
]



import { createRequire } from 'node:module'
const customRequire = createRequire(import.meta.url)

function initDatabase() {
  const Database = customRequire('better-sqlite3')
  const dbPath = path.join(app.getPath('userData'), 'pos_system.db')
  console.log('Database path:', dbPath)
  db = new Database(dbPath)

  db.exec(`
    CREATE TABLE IF NOT EXISTS menu_items (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      price REAL NOT NULL,
      category TEXT NOT NULL,
      description TEXT,
      discount_type TEXT,
      discount_value REAL
    );
    CREATE TABLE IF NOT EXISTS historical_invoices (
      id TEXT PRIMARY KEY,
      total_amount REAL NOT NULL,
      tax_amount REAL NOT NULL,
      discount_amount REAL NOT NULL,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      items_json TEXT NOT NULL
    );
  `)

  const count = db.prepare('SELECT count(*) as count FROM menu_items').get() as { count: number }
  if (count.count === 0) {
    const insert = db.prepare('INSERT INTO menu_items (id, name, price, category, description) VALUES (@id, @name, @price, @category, @description)')
    const insertMany = db.transaction((items: any[]) => {
      for (const item of items) insert.run(item)
    })
    insertMany(seedData)
  }
}

function createWindow() {
  
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    backgroundColor: '#0B0B0E',
    webPreferences: {
      preload: path.join(global.__dirname, 'preload.mjs'),
      nodeIntegration: false,
      contextIsolation: true
    },
  })

  printWindow = new BrowserWindow({
    show: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  })

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL)
  } else {
    mainWindow.loadFile(path.join(global.__dirname, '../dist/index.html'))
  }
}

app.whenReady().then(() => {
  initDatabase()
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

ipcMain.handle('get-menu-items', () => {
  return db.prepare('SELECT * FROM menu_items').all()
})

ipcMain.handle('update-discount', (_: any, id: string, discount_type: string | null, discount_value: number | null) => {
  const stmt = db.prepare('UPDATE menu_items SET discount_type = ?, discount_value = ? WHERE id = ?')
  stmt.run(discount_type, discount_value, id)
  return { success: true }
})

ipcMain.handle('save-invoice', (_: any, invoice: any) => {
  const stmt = db.prepare('INSERT INTO historical_invoices (id, total_amount, tax_amount, discount_amount, items_json) VALUES (?, ?, ?, ?, ?)')
  const id = 'INV-' + Date.now()
  stmt.run(id, invoice.total_amount, invoice.tax_amount, invoice.discount_amount, JSON.stringify(invoice.items))
  return { success: true, id }
})

ipcMain.handle('print-receipt', async (_: any, htmlContent: string) => {
  if (printWindow) {
    await printWindow.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(htmlContent))
    
    try {
      const pdfBuffer = await printWindow.webContents.printToPDF({
        marginsType: 0,
        pageSize: { width: 58000, height: 200000 }, // 58mm width
        printBackground: true,
      })
      const receiptsDir = path.join(app.getPath('documents'), 'DesireAndFlamesReceipts')
      if (!fs.existsSync(receiptsDir)) {
        fs.mkdirSync(receiptsDir, { recursive: true })
      }
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
      const pdfPath = path.join(receiptsDir, `Receipt_${timestamp}.pdf`)
      fs.writeFileSync(pdfPath, pdfBuffer)
    } catch (err) {
      console.error('Failed to save PDF receipt:', err)
    }

    return new Promise((resolve) => {
      printWindow!.webContents.print({ silent: true, margins: { marginType: 'none' } }, (success: boolean, failureReason: string) => {
        resolve({ success, failureReason })
      })
    })
  }
  return { success: false, failureReason: 'Print window not initialized' }
})
