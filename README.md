<div align="center">

<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=700&size=34&duration=3000&pause=800&color=38BDF8&center=true&vCenter=true&width=700&lines=Husky_dev+CDN;Upload+files.+Get+a+link.;Temporary+or+permanent." alt="Husky_dev CDN" />

**Simple file hosting with temporary links and a permanent storage plan.**

<br/>

[![Website](https://img.shields.io/badge/🌐_Live_site-cdn.huskydev.space-38BDF8?style=for-the-badge)](https://cdn.huskydev.space)

[![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![Express](https://img.shields.io/badge/Express-000000?style=flat-square&logo=express&logoColor=white)](https://expressjs.com)
[![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white)](https://www.mongodb.com)
[![Cloudflare](https://img.shields.io/badge/Cloudflare-F38020?style=flat-square&logo=cloudflare&logoColor=white)](https://www.cloudflare.com)
[![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white)](https://vercel.com)
[![EJS](https://img.shields.io/badge/EJS-B4CA65?style=flat-square&logo=ejs&logoColor=black)](https://ejs.co)
![Max file](https://img.shields.io/badge/max_file-5_GB-blue?style=flat-square)

[**Website**](https://cdn.huskydev.space) ·
[**Features**](#-features) ·
[**Plans**](#-plans) ·
[**API**](#-api) ·
[**Self-host**](#-self-hosting) ·
[**FAQ**](#-faq)

</div>

---

## 📌 About

Husky_dev CDN lets you upload a file and get a public link in seconds.

- 🆓 **No account needed** for temporary uploads.
- ♾️ **Permanent storage** with a paid plan.
- 🔑 **API keys** for scripts and tools.
- 🔤 **Original filenames** kept in the link, including spaces and Unicode.
- 🛡️ **Fair-use protection** against abuse on uploads and downloads.

👉 **Try it:** [cdn.huskydev.space](https://cdn.huskydev.space)

---

## ✨ Features

| | |
|---|---|
| ⚡ **Direct uploads** | Files go straight to object storage via signed, single-use URLs. |
| 🕒 **Flexible lifetimes** | From 30 minutes up to 1 year, or permanent. |
| 🔐 **Passwordless admin** | One-time email sign-in link. |
| 👤 **Accounts & API keys** | Rotatable keys, shown only once; manage account-owned files. |
| 🔑 **Password recovery** | One-time reset link sent to the registered email. |
| 📊 **Usage monitoring** | Automatic alerts and safety caps. |
| 🧹 **Automatic cleanup** | Expired files are removed on a schedule. |

---

## 💳 Plans

| | 🆓 Temporary | 💎 Permanent |
|---|---|---|
| **Price** | Free | $5 USD / month |
| **Account** | Not required | Required |
| **Lifetime** | `30m` `2h` `12h` `2d` `30d` `1y` | `never` |
| **Default** | `12h` | – |
| **Max file size** | 5 GB | 5 GB |
| **Storage quota** | – | 100 GB per account |
| **Payment** | – | Manual confirmation |

> If a permanent plan expires, your existing files are kept; only new permanent uploads are blocked.

---

## 🔌 API

Uploading is a three-step flow. Base URL: `https://cdn.huskydev.space`

```bash
# 1. Request an upload URL
curl -X POST https://cdn.huskydev.space/api/presign \
  -H "Content-Type: application/json" \
  -d '{"filename":"photo.png","contentType":"image/png","size":204800,"expiresIn":"2d"}'

# 2. Upload the file to the returned uploadUrl
curl -X PUT "<uploadUrl>" -H "Content-Type: image/png" --data-binary @photo.png

# 3. Confirm with the returned intentId
curl -X POST https://cdn.huskydev.space/api/files \
  -H "Content-Type: application/json" \
  -d '{"intentId":"<intentId>"}'
```

**Lifetimes:** `30m`, `2h`, `12h` (default), `2d`, `30d`, `1y`, `never` (permanent plan only).

**API keys:** create one in your account page. It is shown once and can be rotated or revoked at any time.

> Fair-use rate limits apply to uploads and downloads.

---

## ❓ FAQ

<details>
<summary><b>Do I need an account?</b></summary>
Temporary uploads are anonymous. Sign in before uploading to manage a file later: account owners can share its link or delete it, but cannot change its selected expiration. Password reset links are sent to the registered email and expire after 30 minutes.
</details>

<details>
<summary><b>How do I get the permanent plan?</b></summary>
Create an account on the website and follow the payment instructions shown there. Payments are confirmed manually.
</details>

<details>
<summary><b>What if my plan expires?</b></summary>
Existing permanent files stay online. You just can't add new permanent files until you renew.
</details>

<details>
<summary><b>Can I upload more than 5 GB?</b></summary>
Not currently. Direct uploads are limited to 5 GB per file.
</details>

---

## 🏠 Self-hosting

You can run your own instance. Use your own domains and credentials; the values below are placeholders.

```bash
git clone https://github.com/<your-user>/<your-repo>.git
cd <your-repo>
npm install
cp .env.example .env
npm start
```

Minimum local configuration:

```ini
PUBLIC_BASE_URL=http://localhost:7001
MONGODB_URI=<your MongoDB connection string>
SESSION_SECRET=<random string, 32+ characters>
```

### Stack you will need

| Component | Purpose |
|---|---|
| Node.js hosting (e.g. Vercel) | Web app, API, scheduled cleanup |
| MongoDB | File metadata, accounts, upload intents |
| S3-compatible storage (Cloudflare R2) | File bytes |
| Cloudflare Worker (optional but recommended) | Download gateway with rate limiting |
| SMTP provider | Admin sign-in links, password resets, and alerts |

Required variables are listed in `.env.example`. Never commit real values.

### VS Code

Run **Husky_dev CDN (Express)** with `F5`. Don't use Live Server, since EJS templates need the Express app.

---

## 🔒 Security

- Secrets live only in environment variables; `.env` is git-ignored.
- Report vulnerabilities privately via GitHub **Security → Report a vulnerability**.

---

<div align="center">

Made with 🐺 by **Husky_dev** · [cdn.huskydev.space](https://cdn.huskydev.space)

</div>
