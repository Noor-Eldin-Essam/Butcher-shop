# الداتابيز

PostgreSQL 19. جداول `categories` و`variants` و`products` موجودة في الداتابيز. الباقي **(اقتراح)** مبني على [product.md](product.md)، وكل جدول هيتعمل مع التاسك بتاعته.

## الرسمة (ERD)

```mermaid
erDiagram
  users ||--o{ sessions : has
  users ||--o{ orders : places
  users |o--o{ stock_movements : records
  categories ||--o{ products : "combined in"
  variants ||--o{ products : "combined in"
  products ||--o{ order_items : "sold as"
  products ||--o{ stock_movements : tracks
  orders ||--|{ order_items : contains
  orders |o--o{ stock_movements : causes

  users {
    int id PK
    text name
    text email UK
    text phone
    text password_hash
    user_role role "customer | admin"
    timestamptz created_at
    timestamptz updated_at
  }

  sessions {
    text token_hash PK
    int user_id FK
    timestamptz expires_at
    timestamptz created_at
  }

  categories {
    int id PK
    text name_ar
    text name_en "Angus, Wagyu"
    text slug UK
    int sort_order
    boolean is_active
  }

  variants {
    int id PK
    text name_ar
    text name_en "mince, cubes, steak"
    text slug UK
    int sort_order
    boolean is_active
  }

  products {
    int id PK
    int category_id FK "unique with variant_id"
    int variant_id FK "unique with category_id"
    int price_per_kg "smallest currency unit"
    int stock_grams
    text description_ar
    text description_en
    text image_url
    boolean is_active
    timestamptz created_at
    timestamptz updated_at
  }

  stock_movements {
    int id PK
    int product_id FK
    int order_id FK "nullable"
    int user_id FK "nullable"
    int change_grams "plus in, minus out"
    stock_reason reason
    text note
    timestamptz created_at
  }

  orders {
    int id PK
    int user_id FK
    order_status status
    text contact_name
    text contact_phone
    text address
    text notes
    int total "smallest currency unit"
    timestamptz created_at
    timestamptz updated_at
  }

  order_items {
    int id PK
    int order_id FK
    int product_id FK
    text category_name_ar "copied at purchase"
    text category_name_en "copied at purchase"
    text variant_name_ar "copied at purchase"
    text variant_name_en "copied at purchase"
    int price_per_kg "copied at purchase"
    int requested_grams
    int actual_grams "null until prepared"
    int line_total
  }
```

## Prisma

- الإصدار **7.10.1**. الإصدار 8 نازل في ديسمبر 2026 وغيّر طريقة الشغل بالكامل، فهنستنى لما يستقر.
- الـ schema في `server/prisma/schema.prisma`، وهو المصدر اللي الأنواع والـ migrations بيطلعوا منه.
- أي تغيير في الجداول بيبقى migration جديدة. الـ migration اللي اترفعت ما بتتعدلش.
- شروط `CHECK` بتتكتب بإيدينا في ملف الـ migration، لأن Prisma ما بتدعمهاش في الـ schema.
- الـ migrations بتتطبق أول ما السيرفر يشتغل، قبل ما يستقبل أي طلب.
- لو migration فشلت على الإنتاج، السيرفر ما بيشتغلش لحد ما تتحل بالأمر اللي في [README](../README.md). عشان كده كل migration تتجرّب على بيانات شبه الحقيقية قبل النشر.
- الـ migration الجديدة ما تكسرش الكود القديم (زي مسح عمود لسه بيستخدمه)، عشان الرجوع لإصدار قديم يفضل شغال.

## الدومينات

| الدومين | الجداول |
| --- | --- |
| اليوزرز | `users`، `sessions` |
| المنتجات | `categories`، `variants`، `products` |
| الستوك | `products.stock_grams`، `stock_movements` |
| الأوردرات | `orders`، `order_items` |

الإحصائيات بتتحسب من `orders` و`order_items`، ومالهاش جدول.

## القرارات

1. **الوزن بالجرام كرقم صحيح:** كيلو وربع = `1250`. كده مفيش كسور ولا أخطاء تقريب.
2. **الفلوس كرقم صحيح بأصغر وحدة في العملة:** لنفس السبب. سعر السطر = `price_per_kg × الوزن ÷ 1000`، مقرّب لأقرب وحدة. الوزن هو `actual_grams` لو اتكتب، وقبل كده `requested_grams`.
3. **الصنف = كاتيجوري + فاريشن:** `products` بتربط القايمتين ببعض، وكل تركيبة ليها صف واحد بس (`UNIQUE (category_id, variant_id)`) عليه السعر والستوك. التركيبة اللي مالهاش صف مش معروضة للبيع.
4. **`order_items` بتنسخ اسم الكاتيجوري والفاريشن والسعر:** الأوردر القديم ما بيتغيرش لما الصنف يتعدّل.
5. **`stock_movements` سجل لكل حركة:** `purchase` (دخول)، `sale` (بيع)، `cancellation` (إلغاء أوردر)، `waste` (هالك)، `adjustment` (تعديل يدوي). `stock_grams` هو الرصيد الحالي، والسجل بيقول وصل له إزاي.
6. **إنشاء الأوردر وخصم الستوك في transaction واحدة:** وعلى `stock_grams` شرط `CHECK (stock_grams >= 0)`، فلو اتنين طلبوا آخر كيلو في نفس اللحظة واحد بس ينجح.
7. **الكتالوج بيتخفي وما بيتمسحش:** `is_active = false`، لأن الأوردرات القديمة مرتبطة بيه.
8. **الـ `id` من نوع `int`:** بيكفي أكتر من 2 مليار صف. `bigint` بيطلع في JavaScript كنوع ما بيتحولش لـ JSON.
9. **الأسماء باللغتين في عمودين `_ar` و`_en`:** المتجر بلغتين ثابتتين، فمش محتاجين جدول ترجمات.

## أسئلة مفتوحة

إجابات أسئلة [product.md](product.md) ممكن تغيّر الجداول دي، وأهمها:

- **طلب كزائر:** `orders.user_id` هيبقى اختياري.
- **التوصيل والدفع:** أعمدة أو جداول للعناوين وسعر التوصيل وحالة الدفع.
