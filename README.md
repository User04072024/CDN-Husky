<div align="center">

<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=700&size=34&duration=3000&pause=800&color=38BDF8&center=true&vCenter=true&width=700&lines=Husky_dev+CDN;Upload+files.+Get+a+link.;Temporary+or+permanent." alt="Husky_dev CDN" />

**Free temporary file hosting and a $5/month permanent storage plan, powered by Cloudflare R2.**

<br/>

[![Website](https://img.shields.io/badge/🌐_Live_site-cdn.huskydev.space-38BDF8?style=for-the-badge)](https://cdn.huskydev.space)
[![Files](https://img.shields.io/badge/📁_Files-files.huskydev.space-F38020?style=for-the-badge)](https://files.huskydev.space)
[![Account](https://img.shields.io/badge/👤_Account-/account-8B5CF6?style=for-the-badge)](https://cdn.huskydev.space/account)

[![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![Express](https://img.shields.io/badge/Express-000000?style=flat-square&logo=express&logoColor=white)](https://expressjs.com)
[![MongoDB](https://img.shields.io/badge/MongoDB_Atlas-47A248?style=flat-square&logo=mongodb&logoColor=white)](https://www.mongodb.com/atlas)
[![Cloudflare R2](https://img.shields.io/badge/Cloudflare_R2-F38020?style=flat-square&logo=cloudflare&logoColor=white)](https://developers.cloudflare.com/r2/)
[![Cloudflare Workers](https://img.shields.io/badge/Workers-F38020?style=flat-square&logo=cloudflareworkers&logoColor=white)](https://developers.cloudflare.com/workers/)
[![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white)](https://vercel.com)
[![EJS](https://img.shields.io/badge/EJS-B4CA65?style=flat-square&logo=ejs&logoColor=black)](https://ejs.co)
![Max file](https://img.shields.io/badge/max_file-5_GB-blue?style=flat-square)
![Quota](https://img.shields.io/badge/account_quota-100_GB-blue?style=flat-square)
![Port](https://img.shields.io/badge/dev_port-7001-lightgrey?style=flat-square)

[**Website**](https://cdn.huskydev.space) ·
[**Plans**](#-plans) ·
[**How it works**](#-how-it-works) ·
[**API**](#-api) ·
[**Self-host**](#-self-hosting) ·
[**FAQ**](#-faq)

</div>

---

## 📌 What is Husky_dev CDN?

Husky_dev CDN is a small CDN built by **Husky_dev** where anyone can upload a file and instantly get a public link on [`files.huskydev.space`](https://files.huskydev.space).

- 🆓 **No account needed** for temporary uploads (30 minutes up to 1 year).
- ♾️ **Permanent storage** for **$5 USD / month** with an account.
- 🔑 **API keys** for scripts, bots, ShareX-style tools and apps.
- 🔤 **Your filename is preserved** in the URL, including spaces and Unicode.
- 🛡️ **Protected by a Cloudflare Worker** that rate-limits downloads and rejects expired files.

---

## 🔗 Quick links

| What | Link |
|---|---|
| 🌐 Upload page | [cdn.huskydev.space](https://cdn.huskydev.space) |
| 👤 Account & API keys | [cdn.huskydev.space/account](https://cdn.huskydev.space/account) |
| 🛠️ Admin panel | [cdn.huskydev.space/admin](https://cdn.huskydev.space/admin) |
| 📁 File gateway | [files.huskydev.space](https://files.huskydev.space) |
| ☁️ Cloudflare R2 docs | [developers.cloudflare.com/r2](https://developers.cloudflare.com/r2/) |
| ⚙️ Wrangler docs | [developers.cloudflare.com/workers/wrangler](https://developers.cloudflare.com/workers/wrangler/) |
| ▲ Vercel docs | [vercel.com/docs](https://vercel.com/docs) |

---

## 💳 Plans

| | 🆓 **Temporary** | 💎 **Permanent** |
|---|---|---|
| **Price** | Free | **$5 USD / month** |
| **Account** | Not required | Required |
| **Lifetime** | `30m` `2h` `12h` `2d` `30d` `1y` | `never` (or any lifetime above) |
| **Default lifetime** | `12h` | – |
| **Max file size** | 5 GB | 5 GB |
| **Storage quota** | – | 100 GB per account |
| **API access** | Yes | Yes, with your API key |
| **Payment** | – | Manual confirmation by the admin (no payment processor) |

> If a permanent plan expires or is revoked, your existing permanent files are **kept**; only *new* permanent uploads are blocked.

---

## 🧭 How it works

```mermaid
flowchart LR
    U([👤 You]) -->|1. request upload URL| A[cdn.huskydev.space<br/>Express on Vercel]
    A <--> M[(MongoDB Atlas<br/>metadata)]
    A -->|signed URL| U
    U -->|2. PUT file| R[(Cloudflare R2<br/>cdnhusky)]
    U -->|3. confirm| A
    V([🌍 Anyone with the link]) -->|GET| W{{files.huskydev.space<br/>Cloudflare Worker}}
    W -->|limits + expiry| R
    W -.->|usage events| A
    A -.->|alerts| E[✉️ SMTP]
    C[⏰ Daily cron] -->|/api/cleanup| A
```

| Hostname | Served by | Role |
|---|---|---|
| `cdn.huskydev.space` | Vercel | Website, API, admin |
| `files.huskydev.space` | Cloudflare Worker | Public downloads and rate limiting |

---

## 🔌 API

Full upload in three calls. Base URL: `https://cdn.huskydev.space`

### 1 · Ask for an upload URL

```bash
curl -X POST https://cdn.huskydev.space/api/presign \
  -H "Content-Type: application/json" \
  -d '{
    "filename": "my video.mp4",
    "contentType": "video/mp4",
    "size": 10485760,
    "expiresIn": "2d"
  }'
```

Returns an `uploadUrl` and an `intentId`.

### 2 · Upload the bytes straight to R2

```bash
curl -X PUT "<uploadUrl>" \
  -H "Content-Type: video/mp4" \
  --data-binary @"my video.mp4"
```

The URL is **size-bound** and **create-only**: it can't be replayed or used to overwrite.

### 3 · Confirm and get your link

```bash
curl -X POST https://cdn.huskydev.space/api/files \
  -H "Content-Type: application/json" \
  -d '{ "intentId": "<intentId>" }'
```

Your file is now live at `https://files.huskydev.space/...`

### Lifetimes

| `expiresIn` | `30m` | `2h` | `12h` | `2d` | `30d` | `1y` | `never` |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| Meaning | 30 minutes | 2 hours | 12 hours *(default)* | 2 days | 30 days | 1 year | 🔑 permanent plan only |

### API keys

Create one at **[/account](https://cdn.huskydev.space/account)**. It's shown **once**; you can rotate or revoke it later from the account page (or the admin can revoke it).

### Legacy endpoints

`POST /api/upload` and `GET /api/upload/to` upload through the server and are limited by Vercel's request size. Prefer the direct-to-R2 flow above for anything big.

---

## 📏 Limits

| Per IP | 15 minutes | Per day |
|---|:---:|:---:|
| ⬆️ Uploads | 20 | 100 |
| ⬇️ Downloads | 300 | 3,000 |

| Safety cap | ⚠️ Alert | 🛑 Block |
|---|---|---|
| Storage | 9.0 GB | 9.5 GB |
| Class A ops (estimated) | 900,000 | 950,000 |
| Class B reads | 9 million | 9.5 million |

- Files larger than **1 GB** trigger an admin email before the upload URL is issued.
- Expired files are physically deleted by a **daily cron**, so removal can lag slightly.

---

## ❓ FAQ

<details>
<summary><b>Do I need an account to upload?</b></summary>

No. Temporary uploads are public and anonymous. You only need an account for permanent storage.
</details>

<details>
<summary><b>How do I pay for the permanent plan?</b></summary>

Create an account at <a href="https://cdn.huskydev.space/account">/account</a>, request access and follow the payment instructions shown there. The admin confirms payments manually, then enables 30 days of permanent uploads.
</details>

<details>
<summary><b>What happens when my plan expires?</b></summary>

Your permanent files stay online. You just can't create new permanent uploads until you renew.
</details>

<details>
<summary><b>Can I upload files bigger than 5 GB?</b></summary>

Not yet. Direct uploads use a single PUT (5 GB max). Larger files would need an R2 multipart flow.
</details>

<details>
<summary><b>Why did my link stop working?</b></summary>

Temporary files expire after the lifetime you chose; the gateway rejects expired objects. You may also have hit a per-IP download limit.
</details>

---

## 🏠 Self-hosting

Want to run your own copy? Everything below uses this project's real hostnames as the example; swap in yours.

### Local development

```bash
git clone https://github.com/<your-user>/<your-repo>.git
cd <your-repo>
npm install
npm start
```

Minimum `.env`:

```ini
PUBLIC_BASE_URL=http://localhost:7001
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/
SESSION_SECRET=<random, 32+ characters>
```

SMTP is required for the admin panel. In VS Code press `F5` and run **Husky_dev CDN (Express)**; don't use Live Server, since EJS needs the Express app.

### Environment variables (Vercel → Production)

| Variable | Value / description |
|---|---|
| `PUBLIC_BASE_URL` | `https://cdn.huskydev.space` |
| `SESSION_SECRET` | Random secret, 32+ characters |
| `MONGODB_URI` / `MONGODB_DB` | MongoDB Atlas connection (DB name optional) |
| `ADMIN_EMAIL` | Inbox for admin sign-in and alerts |
| `SMTP_HOST` `SMTP_PORT` `SMTP_USER` `SMTP_PASS` | SMTP credentials; `SMTP_FROM`, `SMTP_SECURE` optional |
| `PAYMENT_INSTRUCTIONS` | Text shown for the manual $5 payment |
| `R2_ACCOUNT_ID` | Your Cloudflare account ID |
| `R2_BUCKET` | `cdnhusky` |
| `R2_ACCESS_KEY_ID` / `R2_SECRET_ACCESS_KEY` | R2 token, **Object Read & Write**, scoped to the bucket |
| `R2_PUBLIC_URL` | `https://files.huskydev.space` |
| `R2_GATEWAY_URL` | `https://files.huskydev.space` |
| `R2_USAGE_WEBHOOK_SECRET` | Same secret as the Worker's `USAGE_WEBHOOK_SECRET` |
| `R2_CLASS_A_BASELINE` / `R2_CLASS_A_BASELINE_MONTH` | Current Class A count and `YYYY-MM` |
| `R2_UNTRACKED_STORAGE_BYTES` | Existing R2 bytes not tracked in MongoDB |
| `CRON_SECRET` | Long random secret for `/api/cleanup` |
| `MAX_R2_UPLOAD_SIZE` / `MAX_FILE_SIZE` | Optional upload size limits |

> Set the baseline variables **before** the app's first request.

### Deploy the R2 gateway Worker

1. In `workers/r2-gateway/wrangler.toml` confirm `bucket_name = "cdnhusky"` and `APP_USAGE_URL = "https://cdn.huskydev.space/api/r2/usage-event"`. Set `CLASS_B_BASELINE` and `CLASS_B_BASELINE_MONTH` from **R2 → cdnhusky → Metrics**.
2. Deploy:

   ```powershell
   npx wrangler login
   npx wrangler secret put USAGE_WEBHOOK_SECRET --config workers\r2-gateway\wrangler.toml
   npx wrangler deploy --config workers\r2-gateway\wrangler.toml
   ```

3. Attach `files.huskydev.space` as a **Custom Domain** on the Worker (**Workers & Pages → huskycdn-r2-gateway → Settings → Domains & Routes**). Keep `cdn.huskydev.space` on Vercel.
4. Disable public `r2.dev` access and never share raw S3 URLs, as they bypass limits.
5. Redeploy on Vercel. Uploads stay disabled until the Worker is reachable.

### R2 CORS

```json
[
  {
    "AllowedOrigins": ["https://cdn.huskydev.space", "http://localhost:7001"],
    "AllowedMethods": ["PUT", "GET", "HEAD"],
    "AllowedHeaders": ["Content-Type", "Content-Length", "If-None-Match", "x-amz-meta-cdn-expires-at"],
    "ExposeHeaders": ["ETag"],
    "MaxAgeSeconds": 3600
  }
]
```

Avoid `*` in production.

---

## 🛠️ Admin panel

Available at [`/admin`](https://cdn.huskydev.space/admin) and protected by a **one-time email link** (valid 15 minutes). The admin can approve payments, grant or revoke access, disable accounts, revoke API keys, delete files, change lifetimes (including making a file permanent) and monitor R2 usage.

---

## 🔒 Security

- Never commit `.env` or secrets.
- Keep R2 keys server-side only and scoped to one bucket.
- Use long random values for `SESSION_SECRET`, `CRON_SECRET` and `R2_USAGE_WEBHOOK_SECRET`.
- Found a vulnerability? Use GitHub's **Security → Report a vulnerability**, not a public issue.

---

## 🤝 Contributing & license

Issues and PRs are welcome. No license has been chosen yet; add a `LICENSE` file (e.g. MIT).

<div align="center">

Made with 🐺 by **Husky_dev** · [cdn.huskydev.space](https://cdn.huskydev.space)

</div>
