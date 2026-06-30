# Desire & Flames POS System

A modern, offline Point of Sale (POS) terminal application built with React, Vite, TypeScript, and Electron. It features a beautiful vintage UI, fast cart management, and receipt printing capabilities.

## 🚀 Installation (For End Users)

If you just want to use the application without dealing with code, follow these steps:

1. **Download the App**: Go to the [Releases](../../releases) page of this repository and download the latest `.exe` file.
2. **Run the App**: Double-click the downloaded `.exe` file to start the POS system. It is a portable executable, so no installation wizard is required.

## 🍔 How to Customize Your Menu

The POS system uses a local SQLite database to store menu items. You can customize the menu in two ways:

### Method 1: Editing the SQLite Database directly (Easiest for `.exe` users)
When you run the app for the first time, it creates a database file.
1. Make sure the POS app is closed.
2. Download a free SQLite database viewer, such as [DB Browser for SQLite](https://sqlitebrowser.org/).
3. Open DB Browser and click "Open Database".
4. Navigate to your app data folder:
   - **Windows:** Press `Win + R`, type `%APPDATA%\desire-and-flames-pos` and hit Enter.
   - You will find a file named `pos_system.db`. Open it.
5. Go to the "Browse Data" tab and select the `menu_items` table.
6. Here, you can add new rows, edit existing items, or delete items. The columns are:
   - `id`: Unique identifier (e.g., `ITEM-01`)
   - `name`: Name of the item
   - `price`: Price (number)
   - `category`: Category name (e.g., `Beverages`)
   - `description`: A short description
7. Click "Write Changes" at the top to save your new menu.
8. Restart the POS app to see your changes!

### Method 2: Editing the Source Code (For Developers)
If you are building the app from source and want to change the default menu that is seeded into the database on first run:
1. Open the file `electron/main.ts`.
2. Locate the `seedData` array near the top of the file.
3. Modify the JSON objects in the array to include your custom menu items.
4. Delete your existing `%APPDATA%\desire-and-flames-pos\pos_system.db` file so the app is forced to re-seed the data on the next run.
5. Rebuild the app (see instructions below).

---

## 💻 Development (For Developers)

To run or build the app from source, you will need [Node.js](https://nodejs.org/) installed on your machine.

### Setup
1. Clone the repository.
2. Run `npm install` in the project root to install dependencies.

### Run in Development Mode
```bash
npm run dev
```

### Build the Executable
```bash
npm run build
```
This will compile the React app and package it using Electron Builder. You will find the generated `.exe` file in the `release` folder.
