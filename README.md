<div align="center">
  <img src="public/favicon.svg" alt="Logo" width="100" height="100" />
  <h1>Desire & Flames POS</h1>
  <p>
    <strong>A modern, offline-first Point of Sale (POS) terminal application built for speed and reliability.</strong>
  </p>

  <p>
    <img alt="React" src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" />
    <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white" />
    <img alt="Electron" src="https://img.shields.io/badge/Electron-191970?style=for-the-badge&logo=Electron&logoColor=white" />
    <img alt="SQLite" src="https://img.shields.io/badge/SQLite-07405E?style=for-the-badge&logo=sqlite&logoColor=white" />
    <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" />
  </p>
</div>

---

## 📖 Overview

Desire & Flames POS is a beautifully designed, high-performance billing system tailored for cafes, restaurants, and retail stores. Featuring a unique vintage-inspired UI, it runs completely offline, ensuring uninterrupted operations regardless of internet connectivity.

## ✨ Key Features

- **⚡ Lightning Fast Cart Management**: Keyboard-friendly operations for rapid checkout.
- **📴 100% Offline Capable**: Powered by a local SQLite database, no cloud dependency.
- **🧾 Instant Receipt Printing**: Generates and prints professional HTML-based thermal receipts.
- **🎨 Vintage Aesthetics**: A carefully crafted dark-mode interface that looks stunning on any terminal display.
- **💰 Discount & Tax Engine**: Built-in support for flat/percentage discounts and tax calculations (e.g., GST).

---

## 🚀 Getting Started (For End Users)

You can run the POS system immediately without any coding knowledge.

1. **Download the Application**  
   Navigate to the [Releases](../../releases) page and download the latest `.exe` file.
2. **Run the Executable**  
   Double-click the downloaded `.exe` file. It's a portable application, meaning no complex installation wizard is required—it runs straight out of the box.

---

## 🍔 Menu Customization

Desire & Flames POS uses a local SQLite database to securely store your menu items and historical invoices. Customizing your menu is straightforward.

### The Easy Way (Using DB Browser)
When you launch the app for the first time, it automatically creates your local database.

1. Download and install a free database viewer like [DB Browser for SQLite](https://sqlitebrowser.org/).
2. Open DB Browser and click **Open Database**.
3. Press `Win + R` on your keyboard, type `%APPDATA%\desire-and-flames-pos` and hit **Enter**.
4. Locate and open the `pos_system.db` file.
5. Switch to the **Browse Data** tab and select the `menu_items` table from the dropdown.
6. **Add, edit, or remove rows** to match your actual restaurant menu. Make sure to fill in:
   - `id`: A unique code (e.g., `BEV-01`)
   - `name`: The item name
   - `price`: The price (numeric)
   - `category`: The category it belongs to (e.g., `Beverages`, `Mains`)
   - `description`: A short description of the item
7. Click **Write Changes** at the top of the window to save.
8. Restart the POS application to see your beautifully updated menu!

---

## 💻 Development Setup (For Developers)

Interested in contributing or compiling the application yourself? Follow these steps.

### Prerequisites
- [Node.js](https://nodejs.org/) (v16 or higher)
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Anirban4ru/billing-system.git
   cd billing-system
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```
   *This launches the Vite development server and the Electron application concurrently with Hot Module Replacement (HMR) enabled.*

### Building the Executable

To package the application into a standalone portable `.exe` for Windows:

```bash
npm run build
```

Once the build process completes, you will find the finished executable inside the `release` directory.

---

<div align="center">
  <i>Built with ❤️ for speed and elegance.</i>
</div>
