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
  end
```

- Traefik هو الوحيد المفتوح على الإنترنت.
- `store` و`admin` بيحوّلوا أي طلب يبدأ بـ `/api` للسيرفر، فالواجهة والـ API على نفس الدومين ومفيش احتياج لـ CORS.
- السيرفر هو الوحيد اللي بيكلّم الداتابيز.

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
| Docker Compose للتطوير والإنتاج | نفس طريقة التشغيل على أي جهاز |
| Traefik كبروكسي | شهادات HTTPS تلقائية، وهو البروكسي اللي Hostinger بتستخدمه |
| الـ images بتتبني على GitHub Actions وتتخزن في GitHub Container Registry | توثيق Hostinger بيقول إنها ما بتبنيش images على السيرفر |
| نشر تلقائي مع كل push على `main` بعد نجاح الفحص والتجربة | خطوات النشر في [README الرئيسي](../README.md) |

## تقسيم الـ API (اقتراح)

| المسار | لمين |
| --- | --- |
| `/api/health` | فحص التشغيل، موجود دلوقتي |
| `/api/auth/*` | الدخول والخروج، مشترك بين التطبيقين |
| `/api/store/*` | المتجر |
| `/api/admin/*` | لوحة الإدارة، وكل اللي تحته محتاج رول `admin` |

## أسئلة مفتوحة

1. التعامل مع الداتابيز: SQL مباشر بـ `pg` (الموجود دلوقتي)، ولا ORM أو query builder؟ وأداة الـ migrations؟
2. صور المنتجات هتتخزن فين: على الـ VPS ولا خدمة تخزين خارجية؟
3. النسخ الاحتياطي للداتابيز: كل قد إيه، ويتحفظ فين؟ لازم يتحسم قبل أول أوردر حقيقي.
