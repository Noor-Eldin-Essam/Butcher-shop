# الداتابيز

PostgreSQL 19. الجداول دي **(اقتراح)** مبني على [product.md](product.md)، ولسه ما اتعملتش في الداتابيز.

## الرسمة (ERD)

```mermaid
erDiagram
  users ||--o{ sessions : has
  users ||--o{ orders : places
  users |o--o{ stock_movements : records
  categories ||--o{ products : contains
  products ||--|{ product_variants : has
  product_variants ||--o{ order_items : "sold as"
  product_variants ||--o{ stock_movements : tracks
  orders ||--|{ order_items : contains
  orders |o--o{ stock_movements : causes

  users {
    bigint id PK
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
    bigint user_id FK
    timestamptz expires_at
    timestamptz created_at
  }

  categories {
    bigint id PK
    text name
    text slug UK
    int sort_order
    boolean is_active
  }

  products {
    bigint id PK
    bigint category_id FK
    text name
    text slug UK
    text description
    text image_url
    boolean is_active
    timestamptz created_at
    timestamptz updated_at
  }

  product_variants {
    bigint id PK
    bigint product_id FK
    text name
    int price_per_kg "smallest currency unit"
    int stock_grams
    boolean is_active
  }

  stock_movements {
    bigint id PK
    bigint variant_id FK
    bigint order_id FK "nullable"
    bigint user_id FK "nullable"
    int change_grams "plus in, minus out"
    stock_reason reason
    text note
    timestamptz created_at
  }

  orders {
    bigint id PK
    bigint user_id FK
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
    bigint id PK
    bigint order_id FK
    bigint variant_id FK
    text product_name "copied at purchase"
    text variant_name "copied at purchase"
    int price_per_kg "copied at purchase"
    int weight_grams
    int line_total
  }
```

## الدومينات

| الدومين | الجداول |
| --- | --- |
| اليوزرز | `users`، `sessions` |
| المنتجات | `categories`، `products`، `product_variants` |
| الستوك | `product_variants.stock_grams`، `stock_movements` |
| الأوردرات | `orders`، `order_items` |

الإحصائيات بتتحسب من `orders` و`order_items`، ومالهاش جدول.

## القرارات

1. **الوزن بالجرام كرقم صحيح:** كيلو وربع = `1250`. كده مفيش كسور ولا أخطاء تقريب.
2. **الفلوس كرقم صحيح بأصغر وحدة في العملة:** لنفس السبب. سعر السطر = `price_per_kg × weight_grams ÷ 1000`، مقرّب لأقرب وحدة.
3. **كل صنف له فاريشن واحد على الأقل:** السعر والستوك دايماً على الفاريشن، فمفيش حالتين مختلفتين في الكود.
4. **`order_items` بتنسخ الاسم والسعر:** الأوردر القديم ما بيتغيرش لما الصنف يتعدّل.
5. **`stock_movements` سجل لكل حركة:** `purchase` (دخول)، `sale` (بيع)، `cancellation` (إلغاء أوردر)، `waste` (هالك)، `adjustment` (تعديل يدوي). `stock_grams` هو الرصيد الحالي، والسجل بيقول وصل له إزاي.
6. **إنشاء الأوردر وخصم الستوك في transaction واحدة:** وعلى `stock_grams` شرط `CHECK (stock_grams >= 0)`، فلو اتنين طلبوا آخر كيلو في نفس اللحظة واحد بس ينجح.
7. **الكتالوج بيتخفي وما بيتمسحش:** `is_active = false`، لأن الأوردرات القديمة مرتبطة بيه.

## أسئلة مفتوحة

إجابات أسئلة [product.md](product.md) ممكن تغيّر الجداول دي، وأهمها:

- **ستوك مشترك بين الفاريشنز:** `stock_grams` و`stock_movements` هينتقلوا من الفاريشن للصنف.
- **وزن فعلي مختلف عن المطلوب:** `order_items` هيحتاج عمود للوزن الفعلي.
- **طلب كزائر:** `orders.user_id` هيبقى اختياري.
- **التوصيل والدفع:** أعمدة أو جداول للعناوين وسعر التوصيل وحالة الدفع.
