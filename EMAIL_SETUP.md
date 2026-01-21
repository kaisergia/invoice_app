# Email Setup

## Desktop Version (Electron)

### Gmail Setup (SMTP - Automatic Sending)

1. **Enable 2-Factor Authentication** on your Gmail account
2. **Generate App Password:**
   - Go to https://myaccount.google.com/apppasswords
   - Select "Mail" and "Windows Computer"
   - Google will generate a 16-character password
3. **Set Environment Variables:**
   - Create a `.env` file in the app directory (same folder as main.js)
   - Add these lines:
     ```
     SMTP_USER=your-email@gmail.com
     SMTP_PASS=your-16-char-app-password
     ```
   - Restart the app

### Features
✅ Automatic email sending
✅ PNG attachment included
✅ Email sent directly from app
✅ No user interaction needed

---

## Android Version (Cordova)

### Email Composer Setup ✓ Already Installed!

The Android version uses the **Cordova Email Composer Plugin** which:
1. Opens native email app (Gmail, Outlook, Yahoo, etc.)
2. Pre-fills recipient with tenant's email
3. Attaches invoice PNG
4. User reviews and sends

### No Setup Required! ✓

**How it works:**
1. Register tenant with email address
2. Create invoice
3. Click "📧 Send via Email"
4. Native email app opens
5. User sends from their email client

### Prerequisites
- At least one email app installed (Gmail, Outlook, etc.)
- Internet connection when sending
- Tenant email address registered

### Features
✅ Works with any email app
✅ Pre-filled tenant email
✅ PNG attachment included
✅ Professional email format
✅ User has full control before sending

---

## Comparison: Desktop vs Android

| Feature | Desktop | Android |
|---------|:-:|:-:|
| **Sending Method** | Automatic (SMTP) | User sends from email app |
| **Setup Required** | Yes (Gmail credentials) | No! |
| **Email Clients** | Gmail only | All installed email apps |
| **User Sees Email** | No | Yes (can edit) |
| **Attachment** | PNG | PNG |
| **Configuration** | .env file | Built-in |

---

## Testing Email Feature

### Desktop
1. Set up `.env` with Gmail credentials
2. Create invoice
3. Click "📧 Share via Email"
4. Email sent automatically

### Android
1. Install app on device/emulator
2. Register tenant with email
3. Create invoice
4. Click "📧 Send via Email"
5. Email app opens → review → send

---

## Important Notes

### Desktop
- The app is configured for Gmail's SMTP server (smtp.gmail.com:587)
- Never commit `.env` files to version control
- App passwords are more secure than storing your actual Gmail password
- Check spam folder if emails don't arrive

### Android
- User must have email app installed
- Internet connection required (through email app)
- Invoice PNG saved in Documents folder
- Works completely offline until user sends

---

## Troubleshooting

### Desktop - Email not sending
- Check `.env` file exists in app directory
- Verify Gmail credentials are correct
- Restart the app after updating `.env`

### Android - No email app available
- Install Gmail, Outlook, or Yahoo Mail from Play Store
- Or use native Android Email app

### Email plugin not working on Android
- Rebuild APK: `cordova build android`
- Verify plugin installed: `cordova plugin list`

---

## For Developers

### Desktop Configuration
- **Plugin**: nodemailer (6.9.7)
- **Protocol**: SMTP TLS
- **Server**: smtp.gmail.com:587
- **File**: main.js - send-email handler

### Android Configuration
- **Plugin**: cordova-plugin-email-composer (0.10.1)
- **Method**: Native email composer intent
- **Function**: emailInvoice() in cordova-app.js
- **Transport**: User's email client
