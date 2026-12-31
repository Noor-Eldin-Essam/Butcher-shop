# القرارات التقنية والمعمارية

## الصورة الكاملة

```mermaid
flowchart LR
  customer([العميل]) -->|HTTPS| traefik[Traefik]
  owner([الأدمن]) -->|HTTPS| traefik
  subgraph vps [Hostinger VPS]
    traefik --> store["store<br/>React + nginx"]
    traefik --> admin["admin<br/>React + nginx"]
    store -->|/api| server["server<br/>Express"]
    admin -->|/api| server
    server --> db[("PostgreSQL 19")]
    backup["backup<br/>كل يوم"] --> db
  end
  backup -->|نسخ متشفّرة| storage[("تخزين S3 بره الـ VPS")]
```

- Traefik هو الوحيد المفتوح على الإنترنت.
- `store` و`admin` بيحوّلوا أي طلب يبدأ بـ `/api` للسيرفر، فالواجهة والـ API على نفس الدومين ومفيش احتياج لـ CORS.
- السيرفر والـ `backup` هما بس اللي بيكلّموا الداتابيز.

## القرارات

| القرار | السبب |
| --- | --- |
| ريبو واحد فيه `store` و`admin` و`server`، وكل واحد مستقل بـ `package.json` | تغيير الفيتشر كله في commit واحد، من غير أدوات monorepo زيادة |
| المتجر ولوحة الإدارة تطبيقين منفصلين | لكل واحد مستخدمين ودومين مختلفين، وكود الإدارة ما بيوصلش للعملاء |
| React + Vite للواجهات | تطوير سريع، والناتج ملفات ثابتة سهلة الاستضافة |
| Express للسيرفر | بسيط ومعروف، وباك اند واحد بيخدم التطبيقين |
| TypeScript بوضع `strict` في كل المشاريع | الغلط في الأنواع بيوقف الـ build قبل ما يوصل للعملاء |
| Oxlint للـ linting | `typescript-eslint` لسه ما بتدعمش TypeScript 7 |
| PostgreSQL 19 | آخر إصدار stable، والبيانات مترابطة ومحتاجة transactions (تفاصيل في [database.md](database.md)) |
| Prisma 7 كـ ORM (تفاصيل في [database.md](database.md)) | أنواع TypeScript جاهزة من الـ schema، وmigrations منظمة لما المشروع يكبر |
| React Router في الواجهات | كل صفحة route واضح، وهو الاختيار المعتاد مع React |
| Docker Compose للتطوير والإنتاج | نفس طريقة التشغيل على أي جهاز |
| صور الأصناف في Docker volume على الـ VPS، والسيرفر بيستقبلها ويحوّلها لـ WebP | أبسط وأرخص بداية، ومن غير خدمة تخزين خارجية |
| Traefik كبروكسي | شهادات HTTPS تلقائية، وهو البروكسي اللي Hostinger بتستخدمه |
| الـ images بتتبني على GitHub Actions وتتخزن في GitHub Container Registry | توثيق Hostinger بيقول إنها ما بتبنيش images على السيرفر |
| نشر تلقائي مع كل push على `main` بعد نجاح الفحص والتجربة | خطوات النشر في [README الرئيسي](../README.md) |

## تقسيم الـ API (اقتراح)

| المسار | لمين |
| --- | --- |
| `/api/health` | فحص التشغيل، موجود دلوقتي |
| `/api/auth/*` | الدخول والخروج، مشترك بين التطبيقين |
| `/api/store/*` | المتجر |
| `/api/images/*` | صور الأصناف، للكل |
| `/api/store/orders/:id/receipt` و`/api/admin/orders/:id/receipt` | إيصال التحويل، لصاحب الأوردر والأدمن بس |
| `/api/admin/*` | لوحة الإدارة، وكل اللي تحته محتاج رول `admin` |

## هيكلة الكود

- الباك اند (`server`): ‏[backend.md](backend.md)
- الفرونت اند (`store` و`admin`): ‏[frontend.md](frontend.md)

## النسخ الاحتياطي

نسخة يومية متشفّرة من الداتابيز والصور في تخزين متوافق مع S3 بره الـ VPS، وأوامر الاسترجاع في [README الرئيسي](../README.md). القرارات في [T10](.tasks/T10-launch.md). لازم تتشغّل قبل أول أوردر حقيقي.
