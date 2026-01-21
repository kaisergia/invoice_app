# Android Build Setup Guide

## Overview
Your Invoice App now has an **Android version** alongside the existing Electron (Desktop) version. The Android app is built with **Apache Cordova** and uses the same modern blue theme and functionality as the desktop version.

**Key differences:**
- ✅ All tenant management features (Create, Read, Update, Delete)
- ✅ Invoice creation and items management
- ✅ PDF/PNG export to Documents folder
- ✅ Local storage for tenant data (no server needed)
- ❌ Email sending (requires alternative setup)
- ✅ Modern responsive design for mobile screens

---

## Project Structure

```
Invoice App/                          (Original Desktop - UNTOUCHED)
├── main.js
├── renderer.js
├── preload.js
├── index.html
├── styles.css
├── package.json
└── README.md

Invoice App Mobile/                   (NEW - Android/Cordova)
├── www/
│   ├── index.html                   (Cordova-adapted)
│   ├── js/
│   │   └── app.js                   (Mobile app logic)
│   ├── css/
│   │   └── styles.css               (Mobile styles)
│   └── cordova.js                   (Auto-generated)
├── platforms/
│   └── android/                     (Android build files)
├── plugins/                          (Cordova plugins)
├── config.xml                        (Cordova config)
└── package.json
```

---

## Prerequisites

Before building for Android, install:

### 1. **Java Development Kit (JDK)**
```powershell
# Download from: https://www.oracle.com/java/technologies/downloads/
# Or install via Chocolatey:
choco install openjdk-17
```

### 2. **Android SDK**
```powershell
# Download Android Studio from: https://developer.android.com/studio
# Install and accept SDK licenses:
sdkmanager --licenses
```

### 3. **Gradle** (included with Android Studio, or install separately)
```powershell
choco install gradle
```

### 4. **Node.js & npm** (already installed on your system)

---

## Building the Android App

### Step 1: Navigate to the Cordova project
```powershell
cd "c:\Users\kaise\OneDrive\Desktop\Invoice App Mobile"
```

### Step 2: Install npm dependencies
```powershell
npm install
```

### Step 3: Build APK (for testing on device/emulator)
```powershell
cordova build android
```

**Output location:** `Invoice App Mobile\platforms\android\app\build\outputs\apk\debug\app-debug.apk`

### Step 4: Build APK (release version - for app store)
```powershell
cordova build android --release
```

**Output location:** `Invoice App Mobile\platforms\android\app\build\outputs\apk\release\app-release-unsigned.apk`

---

## Testing the App

### Option A: Android Emulator
1. Open Android Studio
2. Launch Android Virtual Device (AVD) Manager
3. Start an emulator
4. Run: `cordova run android`

### Option B: Physical Device
1. Enable USB Debugging on your Android phone (Settings > Developer Options)
2. Connect via USB
3. Run: `cordova run android`

### Option C: APK Installation
1. Copy the APK to your phone or emulator
2. Tap to install

---

## Data Storage

### How Tenant Data is Stored
- **Desktop (Electron):** `Documents\Invoices\tenants.json`
- **Android (Cordova):** Browser's `localStorage` (device-local storage)

### How Invoices are Saved
- **Desktop:** Year/Month/Location folders in Documents/Invoices/
- **Android:** Documents folder (accessible via file manager or "Files" app)

### Migrating Data from Desktop to Android
To copy tenant data from desktop to Android:
1. Export tenants from desktop app
2. Use Firebase or cloud storage
3. Or manually import via JSON paste

---

## Plugin Information

The Android app uses these Cordova plugins:

| Plugin | Purpose |
|--------|---------|
| `cordova-plugin-file` | Access device file system for PDF/PNG storage |
| `cordova-plugin-file-opener2` | Open/view saved files |

### Installing Additional Plugins
```powershell
cordova plugin add <plugin-name>
```

---

## Customization & Configuration

### Edit App Name/ID
Edit `config.xml`:
```xml
<widget id="com.margies.invoiceapp" version="1.0.0">
    <name>Invoice App</name>
    <description>Margie's Apartment Management</description>
</widget>
```

### Add App Icon
Place your icon files in `res/icon/android/` (follows standard sizes)

### Signing the Release APK
For distribution:
1. Create a keystore
2. Sign APK with your key
3. Upload to Google Play Store

---

## Troubleshooting

### Build Errors
```powershell
# Clear build cache
cordova clean
cordova build android
```

### Plugins not working
```powershell
# Remove and reinstall plugins
cordova plugin list
cordova plugin remove cordova-plugin-file
cordova plugin add cordova-plugin-file
```

### File access issues
Check `config.xml` has correct permissions:
```xml
<allow-intent href="file://*" />
<access origin="file://*" />
```

---

## Differences from Desktop Version

| Feature | Desktop | Android |
|---------|---------|---------|
| Tenant Management | ✅ Full | ✅ Full |
| Invoice Creation | ✅ Full | ✅ Full |
| PDF Export | ✅ Full | ✅ Full |
| PNG Export | ✅ Full | ✅ Full |
| Email Sending | ✅ (Gmail SMTP) | ⚠️ Manual (Intent) |
| File Access | File System | Documents Folder |
| Data Storage | JSON file | localStorage |
| Multi-user | ❌ | ❌ |

---

## Email Sending on Android

Unlike the desktop version (which uses Electron + nodemailer), the Android version must use:

### Option 1: Intent (Built-in Email)
```javascript
// Add to cordova-app.js if needed:
function sendEmailIntent(subject, body, recipientEmail) {
    const emailUrl = `mailto:${recipientEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(emailUrl);
}
```

### Option 2: Firebase Cloud Messaging
Set up FCM for backend email handling

### Option 3: Cloud Backend API
Call your own backend server to send emails

---

## Next Steps

1. **Install Android Studio & SDK:** Download from developer.android.com
2. **Set up build environment:** Follow Prerequisites section
3. **Build APK:** Run `cordova build android`
4. **Test:** Use emulator or physical device
5. **Customize:** Add your logo and branding
6. **Distribute:** Upload to Google Play Store

---

## Support & Resources

- **Cordova Docs:** https://cordova.apache.org/docs/
- **Android Studio:** https://developer.android.com/studio
- **Google Play Console:** https://play.google.com/console

---

## Important Notes

✅ **Your original Desktop project is completely untouched** - Keep using Electron for desktop
✅ **No code duplication** - Android version adapted from your existing project
✅ **Same data structure** - Easy to sync between platforms if needed
✅ **Free to distribute** - Cordova is open-source

---

**Ready to build? Start with Step 1 above!** 🚀
