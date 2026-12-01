# Rana Raga Miyasiya - School Concert Photo Sale Portal
**Developed for the School Photographic Club (DSCPS)**

A high-performance, mobile-first static web portal designed for school concert photography sales. Parents can browse concert performance segments, view watermarked student photos, select custom print sizes (4R, 6R, 8R, framed), and place orders with student details for **Cash on School Collection**.

Built to run **100% within the free tiers of Firebase and Vercel**, with **zero dependency overhead** and minimal data usage.

---

## 🌟 Key Features

### For Parents & Students
1. **Performance Navigation**: Browse photos grouped by concert performance (Choir, Traditional Kandyan Ves Dance, Eastern Classical Orchestra, Western Brass Band, Theatrical Drama, Grand Finale).
2. **Fast-Loading Previews**: Photos are compressed and web-optimized (~80-120KB) for quick loading on mobile data.
3. **Anti-Screenshot Deterrents**:
   - Disabled right-click context menu and drag-to-save.
   - Transparent security shield overlay over preview images.
   - Permanent digital watermarks embedded directly into photo pixels during upload.
   - Polite screenshot warning on `PrintScreen` key press.
4. **Print Size & Price Selector**: Choose between standard 4R, 6R, 8R, framed prints, and family combo packs priced in Sri Lankan Rupees (LKR / Rs.).
5. **Pay on School Collection**: Parents enter Student Name, Admission Number, and Grade/Class. No advance online card payment required!
6. **Instant WhatsApp Order Copy**: Automatically generates a structured WhatsApp message with the unique Order Reference Code to share with the club or save for personal records.
7. **Order Status Tracker**: Parents can look up their Order Code or Admission Number anytime to see if their prints are printed and ready for collection.

### For the Photographic Club Committee (`admin.html`)
1. **Batch Photo Uploader with Auto-Watermark & Auto-Compression**:
   - Drag & drop multiple student photos.
   - Client-side HTML5 Canvas resizes images to web dimensions (~1200px max) and burns the club watermark banner and unique photo code badge onto the image before saving.
   - Keeps cloud storage usage tiny and eliminates server costs.
2. **Order Roster & Collection Management**:
   - Real-time table of all parent orders.
   - Search by student name, admission number, or order code.
   - Filter by status (`Pending`, `Printing`, `Ready for Collection`, `Collected & Paid`).
   - One-click status updates and direct WhatsApp chat button to message parents.
3. **One-Click CSV Export**:
   - Exports the entire order list into an Excel/Google Sheets-compatible CSV for the photo printing lab and collection desk checklists.
4. **Customizable Pricing & Performance Categories**:
   - Easily add new performance categories or adjust print size prices directly from the browser.

---

## 🚀 Quick Start / Local Testing

Because this is a pure modern static application (using ES Modules, standard HTML5, and CSS):
1. Simply double-click `index.html` to open it directly in Google Chrome, Microsoft Edge, or Firefox!
2. To test the Admin Hub, open `admin.html`. The default committee demo PIN is: **`rrm2026`**.

---

## ☁️ 100% Free Tier Deployment

### Option A: Deploying on Vercel (Recommended - Takes 1 Minute)
1. Push this folder to a GitHub repository or drag-and-drop the folder into [vercel.com](https://vercel.com).
2. The included [vercel.json](file:///d:/DSCPS%20-%20Rana%20Raga%20Miyasiya%20-%20Photo%20Sale/vercel.json) configures static routing and security headers automatically.
3. Deployment is instant and 100% free forever on Vercel's Hobby tier.

### Option B: Deploying on Firebase Hosting & Firestore
1. Create a free Firebase project at [console.firebase.google.com](https://console.firebase.google.com) (choose the **Spark Plan - Free**).
2. Enable **Firestore Database** and **Firebase Storage**.
3. Copy your Firebase Web App credentials into [js/firebase-config.js](file:///d:/DSCPS%20-%20Rana%20Raga%20Miyasiya%20-%20Photo%20Sale/js/firebase-config.js).
4. Run `firebase deploy` using the included [firebase.json](file:///d:/DSCPS%20-%20Rana%20Raga%20Miyasiya%20-%20Photo%20Sale/firebase.json), [firestore.rules](file:///d:/DSCPS%20-%20Rana%20Raga%20Miyasiya%20-%20Photo%20Sale/firestore.rules), and [storage.rules](file:///d:/DSCPS%20-%20Rana%20Raga%20Miyasiya%20-%20Photo%20Sale/storage.rules).
5. **Zero Cost Guarantee**: 100 photos will take only ~10-15MB of storage, well below Firebase's free 5,000MB (5GB) limit.

---

## 📱 Customizing Club WhatsApp Number
Open [js/firebase-config.js](file:///d:/DSCPS%20-%20Rana%20Raga%20Miyasiya%20-%20Photo%20Sale/js/firebase-config.js) and update the `CLUB_WHATSAPP_PHONE` constant:
```javascript
export const CLUB_WHATSAPP_PHONE = "947XXXXXXXX"; // Your Photographic Club WhatsApp number
```
