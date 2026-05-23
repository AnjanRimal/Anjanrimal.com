# Anjan Rimal — Portfolio v3
## Deploy on ANY Platform

---

### ▶ Vercel (Free, 30 seconds)
1. [vercel.com](https://vercel.com) → New Project → drag folder OR connect GitHub
2. No build settings — pure static
3. Deploy → Settings → Domains → `anjanrimal.com`
> `vercel.json` is pre-configured

---

### ▶ Netlify (Free, drag & drop)
1. [netlify.com](https://netlify.com) → drag entire folder onto dashboard
2. Site Settings → Domain Management → custom domain
> `netlify.toml` is pre-configured

---

### ▶ Namecheap / GoDaddy (cPanel shared hosting ~$3/mo)
1. Buy domain + hosting at namecheap.com
2. cPanel → File Manager → `public_html/` → upload ALL files
3. Enable "Show Hidden Files" to upload `.htaccess`
4. SSL: cPanel → SSL/TLS → Let's Encrypt (free)
> `.htaccess` auto-handles HTTPS redirect, caching, gzip

---

### ▶ AWS S3 + CloudFront (~$0.50/mo — your own stack!)
```bash
# 1. Create bucket
aws s3 mb s3://anjanrimal-portfolio --region us-east-1

# 2. Enable static hosting
aws s3 website s3://anjanrimal-portfolio/ \
  --index-document index.html --error-document index.html

# 3. Upload
aws s3 sync . s3://anjanrimal-portfolio \
  --exclude ".git/*" --exclude "*.md" \
  --cache-control "max-age=3600"

# Long-cache assets
aws s3 cp assets/ s3://anjanrimal-portfolio/assets/ \
  --recursive --cache-control "max-age=31536000,public,immutable"

# 4. CloudFront distribution → add ACM cert → custom domain
# 5. Route53: A record → Alias → CloudFront
```
> `.github/workflows/deploy.yml` auto-deploys on every git push

---

### ▶ GitHub Pages (Free)
1. Push to GitHub repo named `AnjanRimal.github.io`
2. Settings → Pages → Source: main branch / root
3. Custom domain: add `anjanrimal.com` in Pages settings

---

### Updating your photo
Replace `assets/photo.jpg` — same filename, done.

### Updating content
All content is in `index.html` — each section is labeled with comments like `══ HERO ══`, `══ ABOUT ══`, etc.
