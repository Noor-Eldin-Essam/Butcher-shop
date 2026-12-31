# الداتابيز

PostgreSQL 19. كل الجداول دي موجودة في الداتابيز.

## الرسمة (ERD)

```mermaid
erDiagram
  users ||--o{ sessions : has
  users ||--o{ password_resets : "asked for"
  users ||--o{ orders : places
  users ||--o{ saved_addresses : has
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
    text phone "nullable"
    text password_hash
    user_role role "customer | admin"
    timestamptz blocked_at "null unless the shop blocked them"
    timestamptz created_at
    timestamptz updated_at
  }

  sessions {
    text token_hash PK
    int user_id FK
    timestamptz expires_at
    timestamptz created_at
  }

  password_resets {
    text token_hash PK
    int user_id FK
    timestamptz expires_at "one hour"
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

  saved_addresses {
    int id PK
    int user_id FK
    text area
    text street
    text building
    text floor
    text apartment
    text landmark
    timestamptz used_at
  }

  products {
    int id PK
    int category_id FK "unique with variant_id"
    int variant_id FK "unique with category_id"
    int price_per_kg "smallest currency unit"
    int stock_grams
    text description_ar
    text description_en
    text[] image_urls "the first one is on the card"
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
    uuid request_id "unique with user_id"
    order_status status
    text contact_name
    text contact_phone
    text area "null in orders from before the address had parts"
    text street
    text building "null like area"
    text floor
    text apartment
    text landmark
    text notes
    payment_method payment_method "cash | instapay | wallet"
    timestamptz paid_at "null until paid"
    text receipt_file "picture of the transfer, null until sent"
    timestamptz receipt_at
    int delivery_fee "copied at purchase"
    int total "items + delivery, smallest currency unit"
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

  shop_settings {
    int id PK "always 1"
    boolean accepting_orders "false by default"
    int delivery_fee "smallest currency unit, null until set"
    text delivery_area_ar
    text delivery_area_en
    text contact_phone
    text instapay_account
    text instapay_name
    text wallet_number
    text wallet_name
    timestamptz updated_at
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
| اليوزرز | `users`، `sessions`، `saved_addresses` |
| المنتجات | `categories`، `variants`، `products` |
| الستوك | `products.stock_grams`، `stock_movements` |
| الأوردرات | `orders`، `order_items` |
| الإعدادات | `shop_settings` |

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
10. **`request_id` بيمنع الأوردر المكرر:** المتصفح بيولّده لكل محاولة طلب، و`UNIQUE (user_id, request_id)` بيخلّي الضغطتين أوردر واحد.
11. **الدفع بـ `paid_at`:** فاضي يعني لسه ما اتدفعش. مفيش بوابة دفع، فمش محتاجين جدول مدفوعات.
12. **الإعدادات صف واحد:** `shop_settings` عليه `CHECK (id = 1)`، وكل إعداد عمود له نوعه.
13. **العنوان مقسّم ومنسوخ في الأوردر:** `saved_addresses` بتحفظ آخر 5 عناوين للعميل عشان يختار منها، والأوردر عليه نسخته، فما بيتغيرش بعدها.

## أسئلة مفتوحة

مفيش.
