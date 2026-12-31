# الفرونت اند

قواعد كتابة الكود في `store` و`admin`: ‏React و React Router و TypeScript. نفس الهيكل في التطبيقين.

## الهيكل

| المكان | مسؤول عن |
| --- | --- |
| `src/router.tsx` | كل الـ routes بـ React Router |
| `src/routes/<اسم>/` | الـ container بتاع الصفحة: بيجيب البيانات (بـ `loader` من React Router في ملف `loader.ts`)، وعنده الـ state، وبيركّب الـ components. الـ components اللي بتخص الصفحة دي بس بتعيش جنبه |
| `src/components/` | components بتتستخدم في أكتر من صفحة. بتاخد props وبتبلّغ بـ events، وما بتكلّمش الـ API |
| `src/cart/` (المتجر) | قواعد السلة وحفظها في المتصفح، من غير React |
| `src/hooks/` | منطق state مشترك بين أكتر من component |
| `src/i18n/` | نصوص الواجهة. المتجر بلغتين، وأي نص ناقص في لغة بيوقف الـ build |
| `src/api/` | المكان الوحيد اللي بيكلّم السيرفر، بأنواع واضحة للطلب والرد |

مثال على صفحة:

```text
src/
  router.tsx
  routes/
    products/
      ProductsRoute.tsx     container: البيانات والـ state
      ProductFilters.tsx    component بيخص الصفحة دي بس
  components/
    ProductCard.tsx         بيتستخدم في أكتر من صفحة
  hooks/
  api/
    products.ts
```

## ترتيب الشغل

`api` ثم الـ components ثم الـ container ثم الـ route.

## القواعد

1. الصفحة ما تتكتبش كلها في ملف واحد: الـ container فوق، وتحته components صغيرة كل واحد له مسؤولية واحدة.
2. الـ component بيبدأ جنب الصفحة بتاعته، وبيتنقل لـ `components/` لما صفحة تانية تحتاجه فعلاً.
3. الـ state يعيش في أقرب أب مشترك للي محتاجينه. الحالة اللي بتخص component لوحده (زي قايمة مفتوحة) بتفضل جواه.
4. [قواعد React](https://react.dev/reference/rules): الـ components والـ hooks من غير side effects وقت الـ render، والـ props والـ state ما بيتعدلوش مباشرة، والـ hooks في أول الـ component بس.
5. القيمة اللي ينفع تتحسب من props أو state بتتحسب وقت الـ render، من غير state زيادة ولا `useEffect`.
6. الفيتشر اللي في المتجر والإدارة مع بعض بيتكتب في كل تطبيق لوحده. هنعمل باكدج مشتركة لما التكرار يبقى مشكلة فعلية.
7. قبل ما يتعمل component جديد، بندوّر في `components/` على واحد ينفع.
8. كل صفحة بتجيب بيانات بتغطي 4 حالات: التحميل، والفاضي، والخطأ، والنجاح.
9. التنسيق بـ CSS Modules جنب الـ component، والألوان والمقاسات متغيرات في `src/index.css`.
10. الاتجاهات بـ `inline-start` و`inline-end` مش يمين وشمال، عشان نفس الـ CSS يشتغل بالعربي والإنجليزي.
11. أي `useEffect` بيفتح حاجة (اشتراك أو timer) لازم يقفلها في الـ cleanup.
12. الحركة بـ CSS وView Transitions من غير مكتبات، والسرعات من متغيرات `src/index.css`. أي محتوى لازم يظهر كامل لما الجهاز طالب تقليل الحركة، وحركة الإدارة أقل من ثلث ثانية. الـ keyframes المشتركة بتتستخدم من متغير (زي `--animation-rise`)، عشان CSS Modules بتغيّر الاسم المكتوب مباشرة.
13. أصفر اليافطة (`--color-sign`) على البلاط الغامق بس، لأنه ما بيتقريش على الأبيض.
