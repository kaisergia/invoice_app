# Invoice App

A modern, beautiful invoice creation application built with Electron, HTML, CSS, and JavaScript.

## Features

✨ **Modern Blue Theme** - Beautiful gradient design with smooth animations
📋 **Easy Invoice Creation** - Simple 3-step process
📊 **Invoice Management** - Add/remove line items with real-time calculations
💾 **Multiple Export Formats** - Save as PDF or PNG
📁 **Organized Storage** - Auto-creates folder structure (Month/Year with Apartment subfolders)
🚀 **Smooth Animations** - Professional transitions and interactions

## Setup & Installation

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Install

1. Navigate to the project folder:
```bash
cd "c:\Users\kaise\OneDrive\Desktop\Invoice App"
```

2. Install dependencies:
```bash
npm install
```

### Run the App

```bash
npm start
```

This will launch the Electron app with the invoice creator interface.

## How to Use

1. **Select Apartment** - Choose between Apartment 1 or Apartment 2
2. **Enter Tenant Name** - Input the tenant's name
3. **Click "Proceed to Invoice"** - Move to the invoice editing screen
4. **Add Items** - Enter description and amount for each charge, click "Add Item"
5. **Review Total** - See the calculated total
6. **Save Invoice** - Click "Save as PDF" or "Save as PNG"
7. **View Folder** - Click "View Folder" to open the storage location

## File Organization

Invoices are automatically saved to:
```
Documents/Invoices/
├── 2026-01
│   ├── apartment_1/
│   │   └── [invoices]
│   └── apartment_2/
│       └── [invoices]
├── 2026-02
│   ├── apartment_1/
│   └── apartment_2/
└── [more months...]
```

## Keyboard Shortcuts

- **Enter** in Description or Amount field - Add item quickly
- **ESC** on success modal - Close modal

## Design Features

- **Responsive Layout** - Works on different screen sizes
- **Color Scheme**: Modern blues (#0066cc, #00a8ff, #0052a3)
- **Animations**: Smooth fade-ins, slide-ups, and hovers
- **Accessibility**: Clear labels, proper contrast ratios
- **Print-Friendly**: Optimized printing styles

## Technology Stack

- **Electron** - Desktop application framework
- **HTML5** - Structure
- **CSS3** - Modern styling with gradients and animations
- **JavaScript (ES6+)** - Application logic
- **html2canvas** - PNG export
- **html2pdf.js** - PDF export

## Build for Distribution

To create an installer or executable:

```bash
npm install --save-dev electron-builder
```

Then update package.json with build configuration and run:
```bash
npm run build
```

## Troubleshooting

- **Files not saving?** - Check if `Documents/Invoices` folder exists or has permissions
- **PDF/PNG not exporting?** - Ensure html2pdf.js and html2canvas are loaded
- **App won't start?** - Verify Node.js is installed: `node --version`

## License

MIT License - Feel free to modify and distribute

---

Created with ❤️ for apartment management
