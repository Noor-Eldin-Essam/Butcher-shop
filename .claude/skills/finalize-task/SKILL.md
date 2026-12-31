---
name: finalize-task
description: Finalize a verified task in the Butcher Shop (كيلو وربع) project - check builds, types, tests and leaks, review the code, merge to main, then confirm it works on the live Hostinger URL. It merges and deploys to production, so use it only when the user asks to finalize, merge, ship or publish a task, e.g. "finalize task T01", "قفل التاسك", "اعمل merge وانشر T02".
---

# إنهاء تاسك ونشرها

طلب المستخدم للـ skill دي هو الموافقة على الـ merge والنشر للتاسك دي بس. أي خطوة تفشل بتوقف اللي بعدها: الـ merge على `main` بينشر على طول، فاللي يعدّي من هنا بيوصل للعملاء.

## 1. جهّز

- التاسك حالتها `verified`، وإنت على الـ branch بتاعها، ومفيش تعديلات مش متسجلة. لو لسه `implemented`، شغّل `verify-task` الأول وكمّل لو نجحت. غير كده قول للمستخدم الناقص ووقف.
- هات آخر `main` وادمجه في الـ branch، عشان الفحص يبقى على اللي هيتنشر فعلاً.

## 2. افحص

شغّل اللي ينفع بالتوازي:

- **البناء:** في `store` و`admin` و`server`: ‏`npm ci`، و`npm run lint`، و`npm run typecheck`، و`npm run build`، و`npm test` لو موجود. التلاتة كلهم، حتى اللي ما اتغيّرش.
- **التسريب:** راجع `git diff main...HEAD` كله. الريبو عام، فدوّر على كلمات سر ومفاتيح وملفات `.env` وبيانات شخصية، وعلى ردود API أو logs بتطلّع حاجة زي `password_hash`. ودوّر كمان على موارد مفتوحة: اتصال داتابيز ما بيتقفلش، أو `useEffect` من غير cleanup.

## 3. راجع الكود

استخدم skill ‏`code-review` على الفرق بين `main` والـ branch لو متاحة، وراجع بنفسك على قواعدنا في [backend.md](../../../docs/backend.md) و[frontend.md](../../../docs/frontend.md) حسب اللي اتغيّر، وبالذات:

- كل طبقة في الباك اند بتعمل شغلها بس، وPrisma جوه `repositories` و`data` بس.
- الصفحات مقسومة container و components، وقواعد React متبعة.
- قواعد البيزنس في `docs/product.md` متطبقة في السيرفر، وكل endpoint للإدارة محمية بالرول.
- الكود بيعمل اللي في التاسك من غير زيادات.

صلّح المشاكل الحقيقية، وبعدها أعد فحوصات الخطوة 2، وجرّب تاني معايير القبول اللي الإصلاح (أو دمج `main`) بيأثر عليها. لو الإصلاح بيغيّر قرار في الخطة، ارجع للمستخدم.

## 4. ادمج

1. ارفع الـ branch وافتح Pull Request عنوانه `TXX: ...`، فيه اللي اتعمل وإزاي اتجرّب.
2. استنى الـ pipeline ينجح. لو فشل، صلّح السبب.
3. اعمل squash merge وامسح الـ branch. كده كل تاسك commit واحد على `main` وسهل يترجع.

ما تعملش force push، ولا merge والـ pipeline فاشل، ولا تتخطى أي فحص.

## 5. اتأكد من الـ production

- تابع الـ run بتاع `main` لحد ما يخلص.
- لو خطوة `deploy` ظهرت `skipped`، يبقى الـ VPS لسه مش متوصل: التاسك بتفضل `verified`، وقول للمستخدم كده وإيه الناقص من [README](../../../README.md). ده مش فشل.
- لو اتنشرت، العنوان هو `DOMAIN` من متغيرات الريبو، ومن غيره `butcher-shop.srv<HOSTINGER_VM_ID>.hstgr.cloud`، وللإدارة `admin.<DOMAIN>` أو `butcher-shop-admin.srv<HOSTINGER_VM_ID>.hstgr.cloud`.
- افتح العنوان الحقيقي وجرّب معايير القبول بتاعة التاسك عليه، مش `/api/health` بس. دي بيانات حقيقية: جرّب بالقراءة، واسأل المستخدم قبل ما تعمل أوردر أو تعدّل أي حاجة هناك.
- لو كله تمام، حوّل الحالة لـ `published` (أول ملف التاسك، والـ log، والـ tracker) بالعنوان اللي اتجرّب ورابط الـ run، وارفعها على `main` بـ commit فيه `[skip ci]` عشان ما نعيدش النشر لتغيير في الـ log.

## 6. لو الـ production فيه مشكلة

- رجّع الحالة لـ `in-progress` بالسبب، وقول للمستخدم فوراً إيه اللي واقف.
- اقترح الرجوع للإصدار اللي قبله (Re-run لخطوة `deploy` في آخر run سليم)، ونفّذه بموافقته. لو التاسك فيها migration، وضّح إن الجداول مش هترجع معاه، وهل الإصدار القديم هيشتغل عليها.

## 7. بلّغ

النتيجة، ورابط الـ run، والعنوان اللي اتجرّب، والحالة النهائية. لو خطوة ما اتعملتش أو ما اتجربتش، قولها بوضوح.
