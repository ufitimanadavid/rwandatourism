# ALICIA TOURISM RWANDA - full website (all features combined)

React + Vite (plain CSS) frontend, Node/Express backend, XAMPP MySQL/MariaDB. No Docker, no Tailwind, no PHP backend.

## QUICK START (Windows 11, XAMPP, PowerShell)
1. Open XAMPP Control Panel and start **MySQL** (and Apache for phpMyAdmin).
2. In http://localhost/phpmyadmin click **Import** and import, in this order:
   `database/schema.sql`, then `database/seed.sql`, then `database/migrations/002_messaging_media_profile.sql`
   (or run `npm run migrate` in step 3 instead of the third file).
3. Backend (first PowerShell window):
```powershell
cd backend
npm install
copy .env.example .env        # edit .env: set JWT_SECRET to a long random text; XAMPP default: DB_USER=root, empty DB_PASSWORD
npm run test-db               # expect: OK: connected to MySQL
npm run migrate               # adds messaging, media and profile-picture tables (safe to repeat)
$env:ADMIN_EMAIL="you@example.com"; $env:ADMIN_PASSWORD="ChooseAStrongPass1"; npm run create-admin
npm run dev                   # API on http://localhost:5000
```
4. Frontend (second PowerShell window):
```powershell
cd frontend
npm install
npm run dev                   # site on http://localhost:5173
```
5. Check destination photos any time: `cd backend` then `npm run check-images` (read-only report).

## WHAT IS INSIDE
Premium homepage (transparent navbar, rainforest hero, Popular Destinations), Destinations + detail pages with maps, Interactive Map with directions,
Photo Gallery with lightbox, Hotels, About, Contact, Apply/Book with reference numbers, Register/Login/Forgot/Reset password (JWT, bcrypt),
User dashboard, Admin dashboard (applications, destinations, messages, users, contact info, Media), user-admin Messaging with image/video attachments,
admin Media management (publish/unpublish by category), profile pictures, Grok chatbot (backend only), light/dark theme, i18n (English, Kinyarwanda, French, Swahili).

## TESTED vs NOT TESTED
Tested (MariaDB 10.11 = XAMPP engine, real browser): production build, registration, login, roles, messaging and attachments, privacy between users,
profile pictures, media upload/publish/edit/delete, public display of published media, destination loading, map markers/filter/popup, 31 browser checks passing.
NOT tested: Windows/XAMPP itself, email (SMTP), Grok chatbot (needs your key), live GPS directions and the OSRM routing service, map tiles (sandbox had no internet), mobile devices (only a narrow browser window).
Hotels management, reviews, weather, trip planner, translation manager and more languages are NOT built yet.

## KEY FACTS
- Photos: `frontend/public/images/` and `frontend/src/data/images.js`. Photos set aside (wrong country / unknown place / too small) are in `photo-review/`.
- Kigali City has no photo in this build; add one file and one line in `images.js`. Several lakes and Gishwati-Mukura also have no verified photo yet (illustration shown, never a broken image).
- Uploaded files live in `backend/uploads/` (back it up with the database). Never commit `.env`.
- Kinyarwanda, French and Swahili are drafts (shown as "(draft)") until a native speaker approves them.
- Coordinates are approximate (`coordinates_verified = 0`). No prices, hotels, phone numbers or statistics were invented.
- Privacy Policy and Terms are templates, not legal advice.

---
(Details by version follow.)

# ALICIA TOURISM RWANDA

React + Vite (plain CSS) frontend, Node/Express backend, XAMPP MySQL database `alicia_tourism_rwanda`.
No Tailwind, no Docker, no PHP backend.

## v4 - messaging, media management, profile settings
**Run the migration once** (adds tables `messages`, `message_attachments`, `media` and one column `users.profile_image`; nothing is dropped):
```powershell
cd backend
npm install
npm run migrate
npm run dev
```
(or import `database/migrations/002_messaging_media_profile.sql` in phpMyAdmin; XAMPP's MariaDB supports it)

How to try it
1. Register two normal users and create an admin (`npm run create-admin`).
2. **Profile** (`/profile`): click the avatar in the navbar. Choose a JPG/PNG/WebP up to 2 MB, see the preview, Save. Remove or replace any time.
3. **Messages** (`/messages`, envelope icon with unread badge): a user chats with the administrators and can attach up to 3 images/videos. The admin sees every conversation, can search any user to start one, and replies. Attachments are private (only that user and admins can open them).
4. **Media** (Admin dashboard > Media tab): choose a file, see the preview, add title, description and category, tick Publish. Published items appear on Photo Gallery ("Added by our team"), Hotels (category Hotels) and the Lakes / Parks / Attractions pages (categories Lakes, National Parks, Forests). Unpublished items stay hidden. Edit, publish/unpublish and delete from the library.
5. **Map**: kept as is; added a type filter and popups with "View details" and "Directions".

Limits: profile 2 MB (images); message attachments 5 MB image / 25 MB video; media 8 MB image / 60 MB video / 10 MB PDF. File types are checked by their real content, not just the name.
Messages refresh every 8-15 seconds (polling), not instantly. Uploaded files are stored in `backend/uploads/` (not in source code); back this folder up with the database.

## v3 - your photos added
28 photos from ufitimana.zip are organised in `frontend/public/images/` (hero, about, akagera, hotels, lakes, nyungwe, volcanoes, experiences) with descriptive names.
`frontend/src/data/images.js` lists every path and alt text. New pages/sections: Photo Gallery (`/gallery`, lightbox), destination galleries, About "On the Ground", Hotels stay ideas, Tourism Experiences on the homepage.
Photos NOT used are in `photo-review/` (see `WHY.txt`): a Uganda lodge, Maasai Mara (Kenya), unknown-location photos and two tiny images.
Kigali City has no photo yet, so its card shows an illustration. Add a real Kigali photo and one line in `images.js`.
Most supplied photos are small (about 736 px wide), so the full-screen hero will look soft on big screens. Replace `public/images/hero/nyungwe-canopy-walkway.jpg` with a 1920 px wide version when you have one.

## v2 - screenshot-style homepage
New transparent navbar, full-screen hero ("EXPLORE THE EXTRAORDINARY"), wave edge, Popular Destinations cards, hotels/lakes/parks/why/climate/CTA sections, Hotels page.
**Photos:** put your pictures in `frontend/public/images/` using the names in `frontend/public/images/README.txt` (or edit `frontend/src/data/images.js`).
Until a photo exists, a clean landscape illustration is shown instead of a broken image.
If you already imported the database, import `database/seed.sql` again (safe: it only adds new rows, such as Kigali City).

## 1. Database (XAMPP)
1. Open XAMPP Control Panel and **Start Apache and MySQL**.
2. Open http://localhost/phpmyadmin, click **Import**, choose `database/schema.sql`, then **Import** again with `database/seed.sql`.
   Both files only add things (`CREATE TABLE IF NOT EXISTS`, `INSERT IGNORE`). They never drop or overwrite existing data.
   If you already have tables with the same names but different columns, compare in phpMyAdmin first and tell me what differs.

## 2. Backend (PowerShell)
```powershell
cd backend
npm install
copy .env.example .env      # then edit .env: set JWT_SECRET (long random text); XAMPP default DB_USER=root, DB_PASSWORD empty
npm run test-db             # should print: OK: connected to MySQL
$env:ADMIN_EMAIL="you@example.com"; $env:ADMIN_PASSWORD="ChooseAStrongPass1"; npm run create-admin
npm run dev                 # http://localhost:5000/api/health
```
Optional: `GROK_API_KEY` (chatbot) and `SMTP_*` (contact and password-reset emails). Without them the site still runs; the chatbot says it is not configured and emails are skipped.

## 3. Frontend (second PowerShell window)
```powershell
cd frontend
npm install
npm run dev                 # http://localhost:5173
```
Put a hero photo at `frontend/public/hero.jpg` (a green gradient shows until then).

## What is included (phase 1)
Home (hero, search, Swiper), Destinations (search and category filter), Destination detail with Leaflet map, Interactive map with GET DIRECTIONS
(browser location with permission, OSRM routing, distance and time, external map link), About, Contact (stored in MySQL, optional SMTP),
Apply/Book (reference numbers, status tracking), Register, Login (JWT, remember me), Forgot/Reset password (hashed tokens, 1 hour expiry),
User dashboard, Admin dashboard (stats, application status, destination CRUD, messages, users, contact info), Climate page, Privacy, Terms,
light/dark theme, accent colour picker, Grok chatbot through the backend, i18n (English, Kinyarwanda, French, Swahili).

## Not done yet (later phases)
Hotels and rooms, photo/video gallery with admin upload (Multer is installed, no upload route yet), reviews, weather (Open-Meteo), trip planner and
saved itineraries, translation manager in admin, more languages (add `translations/<code>.js`), Socket.IO chat, analytics, profile photos, real articles with sources.

## Honest status
- Backend files pass `node --check` and the frontend files pass an esbuild syntax parse.
- NOT tested end to end: `npm install`, `vite build`, MySQL queries, login, applications, maps, routing, Grok, SMTP. Run the steps above and send me any error text.
- Kinyarwanda, French and Swahili are drafts and show "(draft)" in the language menu until a native speaker approves them (set `verified: true` in `src/i18n.js`).
- Destination coordinates are approximate and flagged `coordinates_verified = 0`. No prices, hotels, phone numbers or statistics were invented.
- The OSRM address used is the public demo server: fine for testing, use your own routing server in production.
- Privacy and Terms pages are templates, not legal advice.
