# SPACE 404 - Exclusive Streetwear Vault

A premium clothing storefront built with Next.js, Prisma, and Tailwind CSS.

## 🚀 Quick Start

### 1. Environment Setup
Copy the example environment file and fill in your credentials:
```bash
cp .env.example .env
```
Set the required environment variables in `.env` (and in Vercel for every deployment environment):
- `DATABASE_URL` and `DIRECT_URL`: PostgreSQL connection strings for Prisma.
- `JWT_SECRET`: A random secret of at least 32 characters.
- `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`: Supabase project URL and current publishable key. Existing `SUPABASE_ANON_KEY` deployments remain supported during migration.
- `SUPABASE_SECRET_KEY`: server-only key used to migrate legacy Prisma accounts. Never prefix it with `NEXT_PUBLIC_` or expose it to browser code. Existing `SUPABASE_SERVICE_ROLE_KEY` deployments remain supported during migration.
- `NEXT_PUBLIC_BASE_URL`: The canonical app URL, with no trailing slash.
- `ADMIN_EMAILS`: Comma-separated list of approved administrator email addresses.
- `SUPERUSER_EMAILS`: Comma-separated list of superuser email addresses. Superusers also have admin access.
- Payment provider keys used by your selected checkout provider.

### Supabase Auth, verification emails, and product images

Customer passwords and email verification are handled by Supabase Auth. Set these project settings before accepting signups:

1. In Supabase Authentication settings, enable email confirmations and add your production site's `/auth/confirm` URL to the allowed redirect URLs. Set the Site URL to the production URL. Registration ignores a stale localhost `NEXT_PUBLIC_BASE_URL` in production and falls back to the current request origin, but the Vercel variable should still be set to the canonical site URL.
2. In Supabase Authentication > SMTP Settings, enable custom SMTP and enter the credentials for your provider. For Google SMTP use `smtp.gmail.com`, port `465` or `587`, the full Google address as username, an App Password, and that same address as the sender. For Google Workspace, Supabase's guidance requires the sender and SMTP username to be the Workspace admin email.
3. To brand the verification email, set its subject to `Confirm your SPACE 404 account` and paste `emails/confirm-signup.html` into Supabase Authentication > Email Templates > Confirm signup. Keep the confirmation link placeholder as `{{ .ConfirmationURL }}`. The app handles the verified callback at `/auth/confirm`.
4. Set the Supabase URL, publishable key, secret key, `JWT_SECRET`, canonical `NEXT_PUBLIC_BASE_URL`, and admin email allowlists in Vercel, then redeploy.
5. Create a **public** Supabase Storage bucket named `product-images`, or set `SUPABASE_STORAGE_BUCKET` to a different bucket name in Vercel. The admin image upload API writes there because Vercel's local filesystem is not persistent. The configured Supabase secret key is used server-side for uploads and must never be exposed with a `NEXT_PUBLIC_` prefix.

The product gallery and per-size stock fields require the `20261204120000_product_gallery_and_inventory` Prisma migration. Apply it to Supabase with `npx prisma migrate deploy` before deploying this version. Product images are stored in the `images` array; `imageUrl` remains synchronized to the first gallery image for compatibility. Stock counts are deducted after verified successful payment. New products start with zero units at each size; open a product's Edit page and set counts before making it available to shoppers.

The Admin login page and customer login page both use `/api/auth?action=login`. Admin access is assigned only to addresses in `ADMIN_EMAILS` or `SUPERUSER_EMAILS`, plus legacy database users already marked as admins. A legacy account's old password is verified once against the existing Prisma hash; the account is then moved to Supabase and must verify its email before it can sign in. Public signup never grants administrative privileges.

There is no default admin or superuser password. New administrators create an account at `/register` and verify its email; their email must be listed in `ADMIN_EMAILS` or `SUPERUSER_EMAILS` before they can access the admin area. Existing Prisma admins use their existing password for the first migration and must verify the email link before signing in again.

### 2. Installation
```bash
npm install
```

### 3. Database Initialization
```bash
npx prisma migrate dev
npm run prisma:seed
```

### 4. Run Development Server
```bash
npm run dev
```

---

## 🛠 Features

- **Luxury Aesthetic**: Custom-designed UI with a "dark luxury" theme.
- **Dynamic Collection**: Real-time filtering by category and collection.
- **Admin Vault**: Polished dashboard for managing inventory, collections, and tracking revenue.
- **Secure Checkout**: Integrated with Paystack for seamless global payments.
- **Order Manifest**: Unique order IDs and identity verification for tracking acquisitions.

---

## 📦 Deployment & Hosting

This project is optimized for modern cloud hosting.

### Recommended: Vercel
1. Push your code to a GitHub repository.
2. Connect the repository to [Vercel](https://vercel.com).
3. Add your environment variables in the Vercel dashboard.
4. **Build Settings**: Next.js defaults are correct.
5. **Database**: Use Vercel Postgres or a managed provider like Supabase/Neon.

### Production Build
To test the production build locally:
```bash
npm run build
npm run start
```

---

## 💳 Payment Flow (Paystack)

1. **Initiation**: Checkout creates an order and redirects the user to the Paystack payment gateway.
2. **Verification**: After payment, the user is redirected to `/payments/return`, which calls our API to verify the transaction.
3. **Webhook**: Paystack sends a server-to-server event to `/api/payments/webhook` to ensure the order is marked as paid even if the user closes their browser.

**Local Webhook Testing**:
Use `ngrok` to expose your local environment:
```bash
npx ngrok http 3000
```
Set the Paystack Webhook URL to: `https://<your-ngrok-url>/api/payments/webhook`

---

## 🔐 Security

- **Admin APIs**: Protected by signed application tokens and server-side role checks. Admin access is configured with email allowlists.
- **Environment Safety**: Critical secrets are stored in `.env` and never exposed to the client.
- **Input Validation**: API routes perform server-side checks for order integrity and price tampering.
