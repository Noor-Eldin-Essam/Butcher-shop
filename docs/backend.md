# الباك اند

قواعد كتابة الكود في `server`: ‏Express و TypeScript و Prisma.

## الطبقات

كل طلب بيعدّي على 4 طبقات، وكل طبقة بتكلّم اللي تحتها بس:

```mermaid
flowchart LR
  routes[routes] --> services[services] --> repositories[repositories] --> data[data]
```

| الطبقة | المكان | مسؤولة عن | ممنوع فيها |
| --- | --- | --- | --- |
| Routes | `server/src/routes/` | استقبال الطلب، والتأكد من شكل البيانات، والرد وكود الحالة | قواعد بيزنس أو Prisma |
| Services | `server/src/services/` | قواعد البيزنس، وتحديد إيه اللي يتنفذ في transaction واحدة | `req` و`res` أو Prisma |
| Repositories | `server/src/repositories/` | القراءة والكتابة في الداتابيز وملفات الصور، بأسماء مفهومة زي `findAvailableProducts` | قواعد بيزنس |
| Data | `server/src/data/` و`server/prisma/` | الاتصال بالداتابيز، والـ schema، والـ migrations | أي حاجة تانية |

- `server/src/app.ts` بيجمّع الـ routes، و`server/src/index.ts` بيشغّل السيرفر بس، عشان الاختبارات تستخدم التطبيق من غير ما تشغّله.
- الملفات جوه كل طبقة باسم الدومين: `routes/products.ts` ← `services/products.ts` ← `repositories/products.ts`.
- الحماية (تسجيل الدخول والرول) في `server/src/middleware/`، وبتتطبق على مجموعة routes كاملة.
- الـ service بيرمي خطأ بيزنس له اسم، والـ middleware بيحوّله لكود HTTP في مكان واحد.

## ترتيب الشغل

من تحت لفوق، عشان كل طبقة تتكتب على حاجة شغالة تحتها: ‏`data` ثم `repositories` ثم `services` ثم `routes`.

## القواعد

1. قاعدة البيزنس مكانها الـ service، حتى لو الواجهة بتتأكد منها كمان، لأن أي حد يقدر يكلّم الـ API مباشرة.
2. Prisma ما بتظهرش بره `repositories` و`data`، عشان نقدر نجرّب البيزنس ونغيّر الداتابيز من غير ما كل حاجة تتأثر.
3. أي تغيير في الجداول بيبقى migration جديدة، والـ SQL بتاعها بيتراجع قبل ما تتعتمد. قواعد Prisma والجداول في [database.md](database.md).
4. كل endpoint تحت `/api/admin` محمية بالرول، حسب [authentication.md](authentication.md).
5. أي طلب من عميل يقدر يتكرر ويتعب السيرفر أو المحل له حد: `limitRequests` في `middleware/limits.ts`، أو قاعدة في الـ service لو العدد محفوظ في الداتابيز.
6. الردود والـ logs ما بيطلعش فيها بيانات حساسة زي `password_hash`.
7. كل قاعدة بيزنس أو قيد في الداتابيز له اختبار، بما فيه حالة الرفض. الاختبارات في `server/test/`، وكل ملف بياخد داتابيز مؤقتة بـ `useTestDatabase`.
