# كيلو وربع

«كيلو وربع» هو اسم البراند: متجر أونلاين لبيع اللحمة بأنواعها.

المشروع لسه في البداية: لوحة الإدارة فيها الدخول بس، وجداول الكتالوج موجودة في الداتابيز، والمتجر لسه صفحة فاضية. مواصفات البرودكت والقرارات التقنية في [docs](docs/README.md).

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
| `deploy/monitor.sh` | بيتأكد إن الموقع شغال وكل الـ containers سليمة |
| `backup/` | النسخ الاحتياطي والاسترجاع |
| `.github/workflows/deploy.yml` | الـ pipeline |

## التطوير

```bash
docker compose -f docker-compose.dev.yml up
```

بيانات دخول لوحة الإدارة على جهازك هي `ADMIN_EMAIL` و`ADMIN_PASSWORD` في `docker-compose.dev.yml`.

الإيميلات على جهازك ما بتتبعتش لحد. بتلاقيها في http://localhost:8025

بعد إضافة مكتبة جديدة في أي `package.json`:

```bash
docker compose -f docker-compose.dev.yml up --build -V
```

أوامر الداتابيز، والنظام شغال:

| الأمر | بيعمل إيه |
| --- | --- |
| `docker compose -f docker-compose.dev.yml exec server npm run db:seed` | يضيف أصناف تجريبية وعميل تجريبي (بياناته في `server/prisma/seed.ts`). تشغيله تاني ما بيكررهمش |
| `docker compose -f docker-compose.dev.yml exec server npm run db:migrate` | يعمل migration جديدة بعد تعديل `server/prisma/schema.prisma` |
| `docker compose -f docker-compose.dev.yml exec server npm test` | يشغّل اختبارات السيرفر على داتابيز مؤقتة، من غير ما يلمس بياناتك |

فحص الكود، من جوه أي مشروع من الثلاثة:

```bash
npm run lint
npm run typecheck
```

## النشر على Hostinger

كل push على `main` بيمشي في الخطوات دي لوحده، ولو أي خطوة فشلت اللي بعدها مش بيشتغل:

1. **فحص:** الـ linting والأنواع في المشاريع الثلاثة، واختبارات لوحة الإدارة، واختبارات السيرفر على PostgreSQL حقيقي.
2. **بناء وتجربة:** بناء الـ images وتشغيل النظام كله مع الداتابيز واختباره.
3. **رفع:** الـ images بتترفع على GitHub Container Registry.
4. **نشر:** تحديث المشروع على الـ VPS، والتأكد إن المتجر ولوحة الإدارة بيردّوا على HTTPS.

الـ Pull Requests بتمشي في أول خطوتين بس.

### إعداد أول مرة

المطلوب: خطة VPS (KVM) من Hostinger عليها Docker template، وبورت 80 و 443 مفتوحين ومش مستخدمين من برنامج غير Traefik.

1. اعمل API key من https://hpanel.hostinger.com/profile/api وخزّنه (الأمر هيطلب منك تلصقه):

   ```bash
   gh secret set HOSTINGER_API_KEY
   ```

2. اعمل كلمة سر عشوائية للداتابيز:

   ```bash
   openssl rand -hex 24 | gh secret set POSTGRES_PASSWORD
   ```

3. حط بيانات دخولك للوحة الإدارة. كلمة السر من 12 لـ 72 حرف، حروف إنجليزي وأرقام بس (كل أمر هيطلب منك القيمة):

   ```bash
   gh secret set ADMIN_EMAIL
   ```

   ```bash
   gh secret set ADMIN_PASSWORD
   ```

4. (اختياري) خلّي الموقع يبعت إيميلات، عشان العميل يغيّر كلمة سره بنفسه. من غير الخطوة دي كل حاجة شغالة، والموقع بيقول للعميل يكلّم المحل. أي خدمة SMTP تنفع. الأسهل حساب Gmail للمحل: شغّل فيه التحقق بخطوتين، واعمل App password من https://myaccount.google.com/apppasswords، وبعدها:

   ```bash
   gh variable set SMTP_HOST --body smtp.gmail.com
   ```

   إيميل المحل، في الاتنين:

   ```bash
   gh secret set SMTP_USER
   ```

   ```bash
   gh secret set MAIL_FROM
   ```

   الـ App password من غير المسافات، مش كلمة سر الإيميل نفسه:

   ```bash
   gh secret set SMTP_PASSWORD
   ```

   البورت 465 لوحده. لو الخدمة محتاجة غيره، حطه في المتغير `SMTP_PORT`.

5. شغّل النسخ الاحتياطي **قبل أول أوردر حقيقي**. محتاج خدمة تخزين متوافقة مع S3 (زي Cloudflare R2 أو Backblaze B2): اعمل فيها bucket خاص (private)، ومفتاح يقدر يقرا ويكتب ويمسح فيه بس. وبعدها، بقيم الخدمة بتاعتك:

   ```bash
   gh variable set BACKUP_S3_ENDPOINT
   ```

   ```bash
   gh variable set BACKUP_S3_BUCKET
   ```

   ```bash
   gh secret set BACKUP_S3_KEY_ID
   ```

   ```bash
   gh secret set BACKUP_S3_SECRET
   ```

   لو الخدمة بتطلب region، حطها في المتغير `BACKUP_S3_REGION`. وآخر حاجة كلمة سر التشفير، الأمر ده بيعمل واحدة ويوريهالك:

   ```bash
   openssl rand -hex 24
   ```

   **احفظها عندك في مكان أمين الأول**، وبعدها حطها هنا. GitHub مش هيوريهالك تاني، ومن غيرها النسخ ما بتتفتحش:

   ```bash
   gh secret set BACKUP_PASSWORD
   ```

6. حط رقم الـ VPS. لو اسم السيرفر `srv123456.hstgr.cloud` يبقى الرقم `123456`:

   ```bash
   gh variable set HOSTINGER_VM_ID --body 123456
   ```

7. شغّل النشر:

   ```bash
   gh workflow run deploy.yml
   ```

### الدومين

من غير دومين، العناوين بتبقى `butcher-shop.srv<رقم>.hstgr.cloud` للمتجر و `butcher-shop-admin.srv<رقم>.hstgr.cloud` للإدارة.

عشان تستخدم دومين خاص، اعمل A record للدومين نفسه ولـ `admin` على IP الـ VPS، وبعدها نفّذ الأمر ده وشغّل النشر:

```bash
gh variable set DOMAIN --body example.com
```

### النسخ الاحتياطي

كل يوم 4 الفجر، ومع كل نشر، نسخة متشفّرة من الداتابيز والصور والإيصالات بتروح للتخزين. نسخ الداتابيز بتفضل 30 يوم. الأوامر دي على الـ VPS بـ SSH، من فولدر المشروع:

| الأمر | بيعمل إيه |
| --- | --- |
| `docker compose exec backup restore list` | يعرض النسخ الموجودة |
| `docker compose exec backup restore check` | يجرّب آخر نسخة في داتابيز مؤقتة ويقول فيها كام أوردر وعميل، من غير ما يلمس الشغال. اعملها كل شهر |
| `docker compose exec backup backup once` | يعمل نسخة دلوقتي |

للاسترجاع، على نفس السيرفر أو على سيرفر جديد اتنشر عليه بنفس إعدادات `BACKUP_`:

```bash
docker compose stop server
```

```bash
docker compose run --rm --user 1000:1000 backup restore run
```

```bash
docker compose start server
```

بياخد آخر نسخة، أو حط اسم نسخة من `restore list` في آخر الأمر. الداتابيز اللي كانت موجودة بتفضل باسم `before_restored_…`.

### المراقبة

`.github/workflows/monitor.yml` بيتأكد كل ربع ساعة تقريباً إن المتجر ولوحة الإدارة بيردّوا، وإن كل الـ containers سليمة. لو النسخ الاحتياطي وقف أكتر من 26 ساعة، بيتحسب مشكلة. GitHub بيبعت إيميل لو فشل، لصاحب آخر تعديل في الملف ده. وبيوقف المراقبة بعد 60 يوم من غير أي commit: ساعتها افتح الـ workflow في صفحة Actions ودوس Enable.

### ملاحظات

- ما تغيّرش `POSTGRES_PASSWORD` بعد أول نشر: الداتابيز بتثبّتها أول مرة تشتغل، وتغييرها هنا بس هيقطع اتصال السيرفر بيها.
- لو نسيت كلمة سر لوحة الإدارة أو عايز تغيّرها: غيّر `ADMIN_PASSWORD` بنفس الأمر وشغّل النشر. أي حد كان داخل بالقديمة هيخرج.
- السيرفر بيطبّق الـ migrations الجديدة قبل ما يشتغل. لو واحدة فشلت، السيرفر مش هيشتغل، ولا حتى الإصدار القديم، لحد ما تسجّل إنها اترجعت. ادخل على الـ VPS بـ SSH، ومن فولدر المشروع نفّذ الأمر ده باسم الـ migration اللي في الـ logs، وبعدها ارجع للإصدار القديم أو انشر الإصلاح:

  ```bash
  docker compose run --rm server npx prisma migrate resolve --rolled-back <اسم-الـ-migration>
  ```

- للرجوع لإصدار قديم: افتح الـ run بتاعه في GitHub Actions واعمل Re-run لخطوة `deploy`.
