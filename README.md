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

## ملفات Docker

| الملف | الاستخدام |
| --- | --- |
| `docker-compose.dev.yml` | التطوير على جهازك |
| `docker-compose.yml` | الإنتاج على Hostinger |
| `docker-compose.build.yml` | بناء الـ images بتاعة الإنتاج ورفعها |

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

المطلوب: VPS عليه Docker template.

Hostinger ما بيبنيش images، فلازم تتبني وتترفع على registry (زي GitHub Container Registry أو Docker Hub) الأول.

1. انسخ `.env.example` لملف اسمه `.env` واملا `POSTGRES_PASSWORD` و `IMAGE_PREFIX`. الملف ده ما بيترفعش على Git.
2. سجّل دخول على الـ registry بـ `docker login`، وبعدها ابني الـ images وارفعها:

   ```bash
   docker compose -f docker-compose.yml -f docker-compose.build.yml build
   docker compose -f docker-compose.yml -f docker-compose.build.yml push server store admin
   ```

3. في Docker Manager اختار Compose manually والصق محتوى `docker-compose.yml`، أو Compose from URL بالرابط المباشر (raw) للملف.
4. ضيف `POSTGRES_PASSWORD` و `IMAGE_PREFIX` في الـ environment variables بتاعة المشروع. لو الـ images خاصة (private)، ضيف بيانات الـ registry في Docker Manager.
5. بعد النشر: المتجر على بورت 8080، ولوحة الإدارة على 8081.

الدومين و HTTPS لسه ما اتظبطوش. لازم يتظبطوا قبل ما يبقى فيه تسجيل دخول أو بيانات عملاء.

كلمة سر الداتابيز بتتثبت أول مرة الداتابيز تشتغل. تغييرها في الـ environment variables بعد كده مش بيغيّرها جوه الداتابيز نفسها.
