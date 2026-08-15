# Golden Grain Exports — Rice Business Web App

A full-stack e-commerce site for a rice export/import business: browse the catalog,
capture visitor inquiries, sign up, add to cart, checkout with delivery address, and pay online.

## How each requirement is covered

| # | Requirement | Where it lives |
|---|---|---|
| 1 | Dynamic application | React frontend + Express API + MongoDB — everything is data-driven, no hardcoded pages |
| 2 | Capture visitor details for follow-up | `LeadForm` component on Home, Product, and Contact pages → saved to `Lead` collection → emails you instantly |
| 3 | Connect to database or Excel | MongoDB is the live database; `/api/export/leads` and `/api/export/orders` download `.xlsx` files anytime |
| 4 | Secure | JWT in httpOnly cookies, bcrypt password hashing, Helmet, rate limiting, input sanitization, CORS lock |
| 5 | Cart | `CartContext` + `/api/orders/cart` routes, stored per-user in MongoDB |
| 6 | Manage all rice types | `Product` model with variants (bag sizes/prices); admin-only routes to add/edit/remove |
| 7 | Delivery address | `Address` sub-schema on `User`; collected at checkout |
| 8 | Browse first, sign in to buy | All product routes are public; cart/checkout/orders are behind `ProtectedRoute` |
| 9 | Payment options | Razorpay (UPI/cards/netbanking) integrated, plus Cash on Delivery |

## Project structure

```
rice-business-app/
├── server/            Express + MongoDB API
│   └── src/
│       ├── models/        User, Product, Order, Lead
│       ├── controllers/    business logic
│       ├── routes/         API endpoints
│       ├── middleware/     auth + error handling
│       └── utils/          email + Excel export
└── client/            React (Vite) + Tailwind frontend
    └── src/
        ├── pages/          Home, Products, Cart, Checkout, Orders, Login, Signup, Contact
        ├── components/     Navbar, ProductCard, LeadForm, ProtectedRoute
        └── context/         Auth + Cart global state
```

## Setup — Step by step

### 1. Database (MongoDB Atlas — free tier works)
1. Go to https://www.mongodb.com/cloud/atlas, create a free cluster
2. Create a database user + password
3. Under Network Access, allow your IP (or `0.0.0.0/0` for now, tighten later)
4. Copy your connection string

### 2. Backend
```bash
cd server
npm install
cp .env.example .env
```
Edit `.env` and fill in:
- `MONGO_URI` — your Atlas connection string
- `JWT_SECRET` — any long random string
- `SMTP_USER` / `SMTP_PASS` — a Gmail address + [app password](https://myaccount.google.com/apppasswords) to receive lead notifications
- `OWNER_NOTIFY_EMAIL` — your father's email, where inquiries land
- `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` — from https://dashboard.razorpay.com (use **Test Mode** keys first)

Then:
```bash
npm run seed   # loads sample rice products + creates an admin login
npm run dev    # starts API on http://localhost:5000
```
The seed script prints an admin login (`admin@yourricebusiness.com` / a temp password) — **change this password immediately** by logging in and updating it, or create your own admin user directly in MongoDB.

### 3. Frontend
```bash
cd client
npm install
npm run dev    # starts on http://localhost:5173
```
Vite is already configured to proxy `/api` calls to your backend, so no extra config needed.

Open `http://localhost:5173` — you should see the site with seeded rice products.

## Payment options — what to know

**Razorpay** (implemented) is the right default for an India-based rice business:
- Supports UPI, cards, netbanking, wallets — the entire local buyer base
- Settles in INR directly to your father's bank account
- Test Mode lets you simulate full payments before going live — switch to live keys once your Razorpay account is verified (requires business PAN/GST documents)

**If you'll also sell internationally** (true exports, foreign buyers), consider adding **Stripe** or **PayPal** as a second option later — Razorpay's international support is limited. I kept the payment logic in one controller (`paymentController.js`) so a second gateway can be added alongside it without restructuring anything.

**Cash on Delivery** is included too, since bulk/local rice orders often prefer it.

## Security checklist already in place
- Passwords hashed with bcrypt, never stored or returned in plain text
- Auth token stored in an **httpOnly** cookie (JavaScript can't read it — blocks XSS token theft)
- `helmet` sets secure HTTP headers
- `express-rate-limit` throttles login/signup attempts (brute-force protection)
- `express-mongo-sanitize` strips NoSQL-injection payloads from input
- CORS locked to only your frontend's origin
- All prices/stock are validated server-side before checkout — never trust the frontend for money

**Before going live, also do this:**
1. Deploy behind HTTPS (Render, Railway, or a VPS + Let's Encrypt / Cloudflare)
2. Set `NODE_ENV=production` so cookies require HTTPS
3. Move `RAZORPAY_KEY_ID`/`SECRET` to your hosting provider's secret manager, never commit `.env`
4. Restrict MongoDB Atlas network access to your server's IP only

## Excel export (requirement #3)
Once logged in as admin, visiting these URLs downloads live data as `.xlsx`:
- `GET /api/export/leads` — every visitor inquiry, ready to open in Excel
- `GET /api/export/orders` — every order placed

This means your father can review the day's inquiries and orders in Excel without ever touching MongoDB directly.

## Adding/updating rice products (requirement #6)
Products are managed via the admin-only API for now:
```bash
POST /api/products   (as admin)
{
  "name": "Basmati Gold",
  "riceType": "Basmati",
  "description": "...",
  "variants": [{ "label": "5kg", "price": 500, "stock": 100 }]
}
```
**Next step I'd suggest building:** a simple `/admin` React page with a form + product table, so your father doesn't need Postman/API calls to manage the catalog day-to-day. I can build that next if you'd like — just say the word.

## What to build next (in priority order)
1. **Admin dashboard UI** — manage products, view leads/orders, trigger Excel export, all from the browser
2. **Order status emails** — notify customers when their order ships
3. **Product images** — hook up image uploads (e.g. Cloudinary) instead of the placeholder icon
4. **SEO basics** — meta tags, sitemap, so Google can find the site for "rice export [your city]" type searches
5. **Deploy** — e.g. Vercel (frontend) + Render (backend) + MongoDB Atlas (already cloud-hosted)

## Marketing note
For requirement #2 (capturing visitor interest), the lead form is placed in three high-intent spots: the homepage, every product page, and a dedicated Contact page. Every submission emails you immediately and is saved permanently — so even visitors who never buy anything become a follow-up list you can market to later (e.g. WhatsApp/email campaigns when new stock arrives).
