# كيلو وربع

«كيلو وربع» هو اسم البراند: متجر أونلاين لبيع اللحمة بأنواعها.

المشروع لسه في البداية. الموجود حالياً هيكل فاضي (boilerplate)، وتفاصيل البيزنس والفيتشرز هتتضاف هنا لما تتحدد.

## الهيكل

المشاريع الثلاثة مكتوبة بـ TypeScript.

| الجزء | الدور | التقنية | عنوان التطوير |
| --- | --- | --- | --- |
| `store/` | المتجر اللي بيظهر للعملاء | React + Vite | http://localhost:5173 |
| `admin/` | لوحة إدارة المتجر: المنتجات والكتالوج | React + Vite | http://localhost:5174 |
| `server/` | الباك اند اللي بيخدم المتجر ولوحة الإدارة | Express | http://localhost:4000 |
| `db` | الداتابيز | PostgreSQL 19 | `localhost:5433` |

أي طلب يبدأ بـ `/api` من `store` أو `admin` بيتحوّل تلقائياً للسيرفر، والسيرفر بس هو اللي بيكلّم الداتابيز.

## ملفات التشغيل والنشر

| الملف | الاستخدام |
| --- | --- |
| `docker-compose.dev.yml` | التطوير على جهازك |
| `docker-compose.yml` | الإنتاج على Hostinger |
| `docker-compose.build.yml` | بناء الـ images، بيستخدمه GitHub Actions |
| `deploy/traefik.yml` | البروكسي (Traefik): الدومينات و HTTPS |
| `deploy/deploy.sh` | النشر على Hostinger والتأكد إنه نجح |
| `.github/workflows/deploy.yml` | الـ pipeline |

## التطوير

```bash
docker compose -f docker-compose.dev.yml up
```

بعد إضافة مكتبة جديدة في أي `package.json`:

```bash
docker compose -f docker-compose.dev.yml up --build -V
```

فحص الكود، من جوه أي مشروع من الثلاثة:

```bash
npm run lint
npm run typecheck
```

## النشر على Hostinger

كل push على `main` بيمشي في الخطوات دي لوحده، ولو أي خطوة فشلت اللي بعدها مش بيشتغل:

1. **فحص:** الـ linting والأنواع في المشاريع الثلاثة.
2. **بناء وتجربة:** بناء الـ images وتشغيل النظام كله مع الداتابيز واختباره.
3. **رفع:** الـ images بتترفع على GitHub Container Registry.
4. **نشر:** تحديث المشروع على الـ VPS، والتأكد إن المتجر ولوحة الإدارة بيردّوا على HTTPS.

الـ Pull Requests بتمشي في أول خطوتين بس.

### إعداد أول مرة

المطلوب: VPS عليه Docker template، وبورت 80 و 443 مفتوحين ومش مستخدمين من برنامج غير Traefik.

1. اعمل API key من https://hpanel.hostinger.com/profile/api وخزّنه (الأمر هيطلب منك تلصقه):

   ```bash
   gh secret set HOSTINGER_API_KEY
   ```

2. اعمل كلمة سر عشوائية للداتابيز:

   ```bash
   openssl rand -hex 24 | gh secret set POSTGRES_PASSWORD
   ```

3. حط رقم الـ VPS. لو اسم السيرفر `srv123456.hstgr.cloud` يبقى الرقم `123456`:

   ```bash
   gh variable set HOSTINGER_VM_ID --body 123456
   ```

4. الـ images لازم تبقى عامة (public) عشان الـ VPS يقدر ينزّلها. لو مش عامة: من صفحة كل package على GitHub، ثم Package settings، ثم Change visibility.
5. شغّل النشر:

   ```bash
   gh workflow run deploy.yml
   ```

### الدومين

من غير دومين، العناوين بتبقى `butcher-shop.srv<رقم>.hstgr.cloud` للمتجر و `butcher-shop-admin.srv<رقم>.hstgr.cloud` للإدارة.

عشان تستخدم دومين خاص، اعمل A record للدومين نفسه ولـ `admin` على IP الـ VPS، وبعدها نفّذ الأمر ده وشغّل النشر:

```bash
gh variable set DOMAIN --body example.com
```

### ملاحظات

- ما تغيّرش `POSTGRES_PASSWORD` بعد أول نشر: الداتابيز بتثبّتها أول مرة تشتغل، وتغييرها هنا بس هيقطع اتصال السيرفر بيها.
- للرجوع لإصدار قديم: افتح الـ run بتاعه في GitHub Actions واعمل Re-run لخطوة `deploy`.
