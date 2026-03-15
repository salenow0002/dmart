import { db, pool } from "./index";
import { categoriesTable, productsTable, ordersTable, orderItemsTable, addressesTable, adminsTable, settingsTable, bannersTable } from "./schema";
import { sql } from "drizzle-orm";
import bcryptjs from "bcryptjs";

async function seed() {
  console.log("🌱 Seeding database...");

  await db.delete(orderItemsTable);
  await db.delete(ordersTable);
  await db.delete(addressesTable);
  await db.delete(productsTable);
  await db.delete(categoriesTable);
  await db.delete(adminsTable);
  await db.delete(settingsTable);
  await db.delete(bannersTable);

  await db.execute(sql`ALTER SEQUENCE categories_id_seq RESTART WITH 1`);
  await db.execute(sql`ALTER SEQUENCE products_id_seq RESTART WITH 1`);
  await db.execute(sql`ALTER SEQUENCE orders_id_seq RESTART WITH 1`);
  await db.execute(sql`ALTER SEQUENCE order_items_id_seq RESTART WITH 1`);
  await db.execute(sql`ALTER SEQUENCE addresses_id_seq RESTART WITH 1`);
  await db.execute(sql`ALTER SEQUENCE admins_id_seq RESTART WITH 1`);
  await db.execute(sql`ALTER SEQUENCE settings_id_seq RESTART WITH 1`);
  await db.execute(sql`ALTER SEQUENCE banners_id_seq RESTART WITH 1`);

  const passwordHash = await bcryptjs.hash("admin123", 10);
  await db.insert(adminsTable).values({ username: "admin", passwordHash, email: "admin@dmartstore.com" });

  const settingsData = [
    { key: "storeName", value: "DMart Sale" },
    { key: "currencySymbol", value: "₹" },
    { key: "announcementText", value: "Free Delivery on orders above ₹499 | COD Available | Extra 10% OFF on Prepaid Orders" },
    { key: "upiId", value: "dmartsale@upi" },
    { key: "merchantName", value: "DMart Sale Store" },
    { key: "qrImageUrl", value: "" },
    { key: "pixelId", value: "" },
    { key: "googleAnalyticsId", value: "" },
    { key: "storePhone", value: "+91 98765 43210" },
    { key: "storeEmail", value: "support@dmartsale.com" },
    { key: "deliveryCharge", value: "49" },
    { key: "freeShippingThreshold", value: "499" },
    { key: "logoUrl", value: "/images/logo.png" },
  ];
  await db.insert(settingsTable).values(settingsData);

  const categories = await db.insert(categoriesTable).values([
    { name: "Dry Fruits Combo", slug: "dry-fruits-combo", description: "Premium combo packs of mixed dry fruits", imageUrl: "https://images.unsplash.com/photo-1625937286074-9ca519d5d9df?w=400&q=80", isActive: true },
    { name: "Almonds & Cashews", slug: "almonds-cashews", description: "Premium quality almonds and cashews", imageUrl: "https://images.unsplash.com/photo-1508061253366-f7da158b6d46?w=400&q=80", isActive: true },
    { name: "Nuts & Seeds", slug: "nuts-seeds", description: "Healthy nuts and seeds for daily nutrition", imageUrl: "https://images.unsplash.com/photo-1574570173583-e tried-6e8f5e32?w=400&q=80", isActive: true },
    { name: "Spices & Masala", slug: "spices", description: "Authentic Indian spices and masala blends", imageUrl: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=400&q=80", isActive: true },
    { name: "Cooking Oil & Ghee", slug: "cooking-oil", description: "Pure cooking oils and desi ghee", imageUrl: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400&q=80", isActive: true },
    { name: "Atta & Flour", slug: "atta-flour", description: "Whole wheat atta and specialty flours", imageUrl: "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=400&q=80", isActive: true },
    { name: "Dates & Raisins", slug: "dates-raisins", description: "Premium dates, raisins and dried fruits", imageUrl: "https://images.unsplash.com/photo-1509358271058-acd22cc93898?w=400&q=80", isActive: true },
  ]).returning();

  const products = await db.insert(productsTable).values([
    { name: "Premium Almonds (Badam) - 500g", slug: "premium-almonds-500g", description: "California premium quality almonds, rich in Vitamin E and protein. Perfect for daily snacking and cooking.", price: "349", originalPrice: "699", imageUrl: "https://images.unsplash.com/photo-1508061253366-f7da158b6d46?w=600&q=80", categoryId: categories[1].id, stock: 150, featured: true, bestseller: true, rating: "4.50", reviewCount: 2847, sku: "ALM-500-CAL", tags: "almonds,badam,nuts,protein", specifications: { Weight: "500g", Origin: "California, USA", "Shelf Life": "6 months", Type: "Raw" }, discountPercent: 50 },
    { name: "Roasted Cashews (Kaju) - 250g", slug: "roasted-cashews-250g", description: "Perfectly roasted and salted cashews. Crunchy, tasty and healthy snack.", price: "299", originalPrice: "599", imageUrl: "https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?w=600&q=80", categoryId: categories[1].id, stock: 200, featured: true, bestseller: true, rating: "4.30", reviewCount: 1923, sku: "CSH-250-RST", tags: "cashews,kaju,roasted", specifications: { Weight: "250g", Type: "Roasted & Salted", "Shelf Life": "4 months" }, discountPercent: 50 },
    { name: "Mixed Dry Fruits Gift Box - 1kg", slug: "mixed-dry-fruits-1kg", description: "Premium assorted dry fruits gift box with almonds, cashews, pistachios, walnuts and raisins. Perfect for gifting.", price: "899", originalPrice: "1999", imageUrl: "https://images.unsplash.com/photo-1625937286074-9ca519d5d9df?w=600&q=80", categoryId: categories[0].id, stock: 75, featured: true, bestseller: true, rating: "4.70", reviewCount: 3412, sku: "MDF-1KG-GFT", tags: "combo,gift,dry fruits,festive", specifications: { Weight: "1kg", Contents: "Almonds, Cashews, Pistachios, Walnuts, Raisins", Packaging: "Premium Gift Box" }, discountPercent: 55 },
    { name: "Pistachios (Pista) - 200g", slug: "pistachios-200g", description: "Iranian pistachios, lightly salted. Rich in antioxidants and healthy fats.", price: "399", originalPrice: "799", imageUrl: "https://images.unsplash.com/photo-1525201548942-d8732f6617a0?w=600&q=80", categoryId: categories[1].id, stock: 120, featured: true, rating: "4.40", reviewCount: 1567, sku: "PIS-200-IRN", tags: "pista,pistachios,premium", specifications: { Weight: "200g", Origin: "Iran", Type: "Lightly Salted" }, discountPercent: 50 },
    { name: "Walnuts (Akhrot) - 250g", slug: "walnuts-250g", description: "Premium Kashmir walnuts, high in omega-3 fatty acids. Great for brain health.", price: "249", originalPrice: "499", imageUrl: "https://images.unsplash.com/photo-1563412885-a21e7f391041?w=600&q=80", categoryId: categories[2].id, stock: 180, featured: false, bestseller: true, rating: "4.20", reviewCount: 987, sku: "WLN-250-KSH", tags: "walnuts,akhrot,omega3", specifications: { Weight: "250g", Origin: "Kashmir, India" }, discountPercent: 50 },
    { name: "Medjool Dates - 500g", slug: "medjool-dates-500g", description: "Premium Medjool dates from Saudi Arabia. Naturally sweet and nutrient-rich.", price: "449", originalPrice: "899", imageUrl: "https://images.unsplash.com/photo-1509358271058-acd22cc93898?w=600&q=80", categoryId: categories[6].id, stock: 90, featured: true, rating: "4.60", reviewCount: 2134, sku: "DTS-500-MDJ", tags: "dates,medjool,sweet", specifications: { Weight: "500g", Origin: "Saudi Arabia", Type: "Medjool" }, discountPercent: 50 },
    { name: "Green Raisins (Kishmish) - 500g", slug: "green-raisins-500g", description: "Afghan green raisins, seedless and naturally sweet. Perfect for cooking and snacking.", price: "199", originalPrice: "399", imageUrl: "https://images.unsplash.com/photo-1596273312946-6b1332f5a76f?w=600&q=80", categoryId: categories[6].id, stock: 250, featured: false, rating: "4.10", reviewCount: 756, sku: "RSN-500-GRN", tags: "raisins,kishmish,dried fruits", specifications: { Weight: "500g", Type: "Seedless Green" }, discountPercent: 50 },
    { name: "Pumpkin Seeds - 200g", slug: "pumpkin-seeds-200g", description: "Raw pumpkin seeds rich in zinc and magnesium. Superfood for daily nutrition.", price: "179", originalPrice: "349", imageUrl: "https://images.unsplash.com/photo-1574226516831-e1dff420e562?w=600&q=80", categoryId: categories[2].id, stock: 300, featured: false, rating: "4.30", reviewCount: 1243, sku: "PMP-200-RAW", tags: "seeds,pumpkin,superfood", specifications: { Weight: "200g", Type: "Raw, Unsalted" }, discountPercent: 49 },
    { name: "Chia Seeds - 250g", slug: "chia-seeds-250g", description: "Organic chia seeds loaded with fiber and omega-3. Great for smoothies and puddings.", price: "199", originalPrice: "399", imageUrl: "https://images.unsplash.com/photo-1514733670139-4d87a1941d55?w=600&q=80", categoryId: categories[2].id, stock: 400, featured: true, rating: "4.50", reviewCount: 1876, sku: "CHA-250-ORG", tags: "chia,seeds,organic,superfood", specifications: { Weight: "250g", Type: "Organic" }, discountPercent: 50 },
    { name: "Kashmiri Saffron (Kesar) - 1g", slug: "kashmiri-saffron-1g", description: "Pure Kashmiri saffron threads. Premium grade for cooking, milk and desserts.", price: "299", originalPrice: "599", imageUrl: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=600&q=80", categoryId: categories[3].id, stock: 50, featured: true, bestseller: true, rating: "4.80", reviewCount: 3254, sku: "SFR-1G-KSH", tags: "saffron,kesar,premium,spice", specifications: { Weight: "1g", Origin: "Kashmir, India", Grade: "Premium A+" }, discountPercent: 50 },
    { name: "Turmeric Powder (Haldi) - 500g", slug: "turmeric-powder-500g", description: "Pure turmeric powder from Erode. High curcumin content for cooking and health.", price: "89", originalPrice: "179", imageUrl: "https://images.unsplash.com/photo-1615485500704-8e990f9900f7?w=600&q=80", categoryId: categories[3].id, stock: 500, featured: false, rating: "4.20", reviewCount: 945, sku: "TRM-500-ERD", tags: "turmeric,haldi,spice", specifications: { Weight: "500g", Origin: "Erode, Tamil Nadu" }, discountPercent: 50 },
    { name: "Red Chilli Powder - 250g", slug: "red-chilli-powder-250g", description: "Guntur red chilli powder. Perfect heat and vibrant color for all dishes.", price: "69", originalPrice: "149", imageUrl: "https://images.unsplash.com/photo-1583119022894-919a68a3d0e3?w=600&q=80", categoryId: categories[3].id, stock: 350, featured: false, rating: "4.00", reviewCount: 678, sku: "RCH-250-GNT", tags: "chilli,mirchi,spice", specifications: { Weight: "250g", Origin: "Guntur, AP" }, discountPercent: 54 },
    { name: "Cold Pressed Coconut Oil - 1L", slug: "coconut-oil-1l", description: "Virgin cold pressed coconut oil. 100% pure and natural for cooking and hair care.", price: "349", originalPrice: "699", imageUrl: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600&q=80", categoryId: categories[4].id, stock: 200, featured: true, rating: "4.40", reviewCount: 1567, sku: "COL-1L-VRG", tags: "coconut oil,cold pressed,organic", specifications: { Volume: "1 Litre", Type: "Cold Pressed Virgin" }, discountPercent: 50 },
    { name: "Pure Desi Ghee - 500ml", slug: "desi-ghee-500ml", description: "Traditional Amul-style pure cow ghee. Rich aroma and taste for cooking and sweets.", price: "399", originalPrice: "599", imageUrl: "https://images.unsplash.com/photo-1631236302335-3a47588fde41?w=600&q=80", categoryId: categories[4].id, stock: 100, featured: true, bestseller: true, rating: "4.70", reviewCount: 2890, sku: "GHE-500-COW", tags: "ghee,desi,pure,cow", specifications: { Volume: "500ml", Type: "Pure Cow Ghee" }, discountPercent: 33 },
    { name: "Whole Wheat Atta - 5kg", slug: "wheat-atta-5kg", description: "Chakki fresh whole wheat atta. Makes soft and fluffy rotis every time.", price: "249", originalPrice: "449", imageUrl: "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=600&q=80", categoryId: categories[5].id, stock: 300, featured: false, rating: "4.30", reviewCount: 1345, sku: "WHA-5KG-CHK", tags: "atta,wheat,flour,roti", specifications: { Weight: "5kg", Type: "Whole Wheat Chakki" }, discountPercent: 45 },
    { name: "Besan (Gram Flour) - 1kg", slug: "besan-1kg", description: "Premium quality besan for pakoras, laddu and all your favorite recipes.", price: "89", originalPrice: "169", imageUrl: "https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=600&q=80", categoryId: categories[5].id, stock: 450, featured: false, rating: "4.10", reviewCount: 567, sku: "BSN-1KG-PRM", tags: "besan,gram flour,cooking", specifications: { Weight: "1kg", Type: "Fine Ground" }, discountPercent: 47 },
    { name: "Flax Seeds (Alsi) - 250g", slug: "flax-seeds-250g", description: "Raw flax seeds rich in omega-3 and lignans. Heart-healthy superfood.", price: "99", originalPrice: "199", imageUrl: "https://images.unsplash.com/photo-1615485736257-1abb97d5d8b4?w=600&q=80", categoryId: categories[2].id, stock: 350, featured: false, rating: "4.20", reviewCount: 876, sku: "FLX-250-RAW", tags: "flax,seeds,omega3", specifications: { Weight: "250g", Type: "Raw" }, discountPercent: 50 },
    { name: "Dry Fruits & Nuts Trail Mix - 400g", slug: "trail-mix-400g", description: "Healthy trail mix with almonds, cashews, cranberries, pumpkin seeds and more.", price: "449", originalPrice: "899", imageUrl: "https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?w=600&q=80", categoryId: categories[0].id, stock: 160, featured: true, rating: "4.50", reviewCount: 2345, sku: "TRM-400-MIX", tags: "trail mix,combo,healthy,snack", specifications: { Weight: "400g", Contents: "Almonds, Cashews, Cranberries, Pumpkin Seeds, Sunflower Seeds" }, discountPercent: 50 },
    { name: "Anjeer (Dried Figs) - 250g", slug: "anjeer-250g", description: "Premium Afghan dried figs. Sweet, nutritious and great for digestive health.", price: "299", originalPrice: "599", imageUrl: "https://images.unsplash.com/photo-1601379327928-beebef440a63?w=600&q=80", categoryId: categories[6].id, stock: 130, featured: false, bestseller: true, rating: "4.40", reviewCount: 1234, sku: "ANJ-250-AFG", tags: "anjeer,figs,dried fruits", specifications: { Weight: "250g", Origin: "Afghanistan" }, discountPercent: 50 },
    { name: "Garam Masala Powder - 100g", slug: "garam-masala-100g", description: "Aromatic blend of 13 premium spices. Authentic taste for all Indian curries.", price: "79", originalPrice: "149", imageUrl: "https://images.unsplash.com/photo-1505253304499-671c55eb57fe?w=600&q=80", categoryId: categories[3].id, stock: 600, featured: false, rating: "4.30", reviewCount: 890, sku: "GRM-100-BLD", tags: "garam masala,spice blend,cooking", specifications: { Weight: "100g", Type: "13-Spice Blend" }, discountPercent: 47 },
    { name: "Mustard Oil (Sarson Ka Tel) - 1L", slug: "mustard-oil-1l", description: "Pure cold pressed mustard oil. Pungent flavor perfect for pickles and cooking.", price: "189", originalPrice: "349", imageUrl: "https://images.unsplash.com/photo-1596910547807-5a9d7baed35e?w=600&q=80", categoryId: categories[4].id, stock: 220, featured: false, rating: "4.10", reviewCount: 567, sku: "MUS-1L-CLD", tags: "mustard oil,sarson,cooking oil", specifications: { Volume: "1 Litre", Type: "Cold Pressed" }, discountPercent: 46 },
    { name: "Sunflower Seeds - 200g", slug: "sunflower-seeds-200g", description: "Raw sunflower seeds packed with Vitamin E. Perfect for snacking and salads.", price: "129", originalPrice: "249", imageUrl: "https://images.unsplash.com/photo-1612187209234-e0a0d4545980?w=600&q=80", categoryId: categories[2].id, stock: 280, featured: false, rating: "4.00", reviewCount: 456, sku: "SUN-200-RAW", tags: "sunflower,seeds,snack", specifications: { Weight: "200g", Type: "Raw" }, discountPercent: 48 },
    { name: "Dry Fruits Power Pack - 750g", slug: "power-pack-750g", description: "Energy-boosting mix of almonds, cashews, walnuts, dates and apricots.", price: "699", originalPrice: "1499", imageUrl: "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=600&q=80", categoryId: categories[0].id, stock: 85, featured: true, bestseller: true, rating: "4.60", reviewCount: 1876, sku: "PWR-750-ENR", tags: "power pack,energy,combo", specifications: { Weight: "750g", Contents: "Almonds, Cashews, Walnuts, Dates, Apricots" }, discountPercent: 53 },
    { name: "Apricots (Khubani) - 250g", slug: "apricots-250g", description: "Turkish dried apricots. Sweet, tangy and rich in iron and fiber.", price: "249", originalPrice: "499", imageUrl: "https://images.unsplash.com/photo-1535185384036-28bbc8035f28?w=600&q=80", categoryId: categories[6].id, stock: 170, featured: false, rating: "4.20", reviewCount: 678, sku: "APR-250-TRK", tags: "apricots,khubani,dried fruits", specifications: { Weight: "250g", Origin: "Turkey" }, discountPercent: 50 },
    { name: "Multigrain Atta - 5kg", slug: "multigrain-atta-5kg", description: "7-grain flour blend with wheat, ragi, jowar, bajra and more. Nutritious rotis.", price: "349", originalPrice: "649", imageUrl: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600&q=80", categoryId: categories[5].id, stock: 150, featured: false, rating: "4.40", reviewCount: 987, sku: "MGA-5KG-7GR", tags: "multigrain,atta,flour,healthy", specifications: { Weight: "5kg", Type: "7-Grain Blend" }, discountPercent: 46 },
    { name: "Black Pepper Whole - 100g", slug: "black-pepper-100g", description: "Malabar black pepper. Bold flavor and aroma for seasoning and cooking.", price: "149", originalPrice: "299", imageUrl: "https://images.unsplash.com/photo-1599909533961-fea42f1b909c?w=600&q=80", categoryId: categories[3].id, stock: 400, featured: false, rating: "4.30", reviewCount: 1123, sku: "BPP-100-MLB", tags: "black pepper,kali mirch,spice", specifications: { Weight: "100g", Origin: "Malabar, Kerala" }, discountPercent: 50 },
  ]).returning();

  await db.insert(bannersTable).values([
    { title: "Premium Dry Fruits", subtitle: "Up to 85% OFF on Combo Packs", imageUrl: "https://images.unsplash.com/photo-1625937286074-9ca519d5d9df?w=1200&q=80", linkUrl: "/products", isActive: true, sortOrder: 1 },
    { title: "Healthy & Natural", subtitle: "Free Delivery on All Orders Above ₹499", imageUrl: "https://images.unsplash.com/photo-1509358271058-acd22cc93898?w=1200&q=80", linkUrl: "/products", isActive: true, sortOrder: 2 },
    { title: "Festival Special", subtitle: "Gift Boxes Starting ₹449", imageUrl: "https://images.unsplash.com/photo-1574226516831-e1dff420e562?w=1200&q=80", linkUrl: "/products", isActive: true, sortOrder: 3 },
  ]);

  const sessionId = "seed-session-001";
  const [addr] = await db.insert(addressesTable).values({
    sessionId, fullName: "Rahul Sharma", phone: "+91 98765 43210", addressLine1: "42, MG Road, Koramangala",
    addressLine2: "Near Forum Mall", city: "Bangalore", state: "Karnataka", postalCode: "560034", country: "India", isDefault: true,
  }).returning();

  const statuses = ["pending", "pending", "processing", "shipped", "delivered", "delivered", "delivered", "cancelled", "processing", "shipped", "delivered", "pending"];
  const paymentMethods = ["cod", "phonepe", "paypal", "cod", "credit_card", "phonepe", "cod", "cod", "paypal", "phonepe", "cod", "credit_card"];
  const paymentStatuses = ["pending", "paid", "paid", "pending", "paid", "paid", "pending", "pending", "paid", "paid", "pending", "paid"];

  for (let i = 0; i < 12; i++) {
    const prod1 = products[i % products.length];
    const prod2 = products[(i + 3) % products.length];
    const qty1 = Math.floor(Math.random() * 3) + 1;
    const qty2 = Math.floor(Math.random() * 2) + 1;
    const sub1 = Number(prod1.price) * qty1;
    const sub2 = Number(prod2.price) * qty2;
    const subtotal = sub1 + sub2;
    const total = subtotal;
    const createdAt = new Date(Date.now() - (12 - i) * 2 * 24 * 60 * 60 * 1000);

    const [order] = await db.insert(ordersTable).values({
      sessionId, status: statuses[i], subtotal: subtotal.toString(), shippingCost: "0", total: total.toString(),
      addressId: addr.id, paymentMethod: paymentMethods[i], paymentStatus: paymentStatuses[i], createdAt, updatedAt: createdAt,
    }).returning();

    await db.insert(orderItemsTable).values([
      { orderId: order.id, productId: prod1.id, productName: prod1.name, productImage: prod1.imageUrl, price: prod1.price, quantity: qty1, subtotal: sub1.toString() },
      { orderId: order.id, productId: prod2.id, productName: prod2.name, productImage: prod2.imageUrl, price: prod2.price, quantity: qty2, subtotal: sub2.toString() },
    ]);
  }

  console.log("✅ Seed complete!");
  console.log("   Admin: username=admin, password=admin123");
  console.log(`   Categories: ${categories.length}`);
  console.log(`   Products: ${products.length}`);
  console.log("   Orders: 12");
  await pool.end();
}

seed().catch(e => { console.error(e); process.exit(1); });
