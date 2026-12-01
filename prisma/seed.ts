import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Velora Clocks database...");

  // 1. Admin & Demo Customer
  const adminHash = await bcrypt.hash("VeloraAdmin2026!", 10);
  await prisma.user.upsert({
    where: { email: "admin@veloraclocks.com" },
    update: { passwordHash: adminHash, role: "ADMIN", name: "Velora Concierge" },
    create: {
      name: "Velora Concierge",
      email: "admin@veloraclocks.com",
      passwordHash: adminHash,
      role: "ADMIN",
    },
  });

  // 2. Categories (4 Collections)
  const categoriesData = [
    {
      name: "Monolith Metal",
      slug: "monolith-metal",
      tagline: "Precision-Milled Anodized Aluminum & Steel",
      description:
        "Architectural wall sculptures CNC-milled from aerospace-grade aluminum with zero-tolerance beveled edges and silent sweep geometry.",
      featured: true,
      sortOrder: 1,
    },
    {
      name: "Aurelia Brass",
      slug: "aurelia-brass",
      tagline: "Hand-Brushed Champagne & Sunburst Brass",
      description:
        "Luminous solid brass timepieces finished with micro-crystalline satin lacquer that ages gracefully in contemporary living spaces.",
      featured: true,
      sortOrder: 2,
    },
    {
      name: "Nordic Sculpt",
      slug: "nordic-sculpt",
      tagline: "Kiln-Dried Walnut & Fluted Timber Forms",
      description:
        "Warm acoustic timber meets minimalist horology. Hand-oiled walnut and ash fluted rings paired with floating metallic indices.",
      featured: true,
      sortOrder: 3,
    },
    {
      name: "Lumina Acrylic",
      slug: "lumina-acrylic",
      tagline: "Diffused Ambient LED Halo & Optical Glass",
      description:
        "Floating dual-plane optical acrylic with warm 2700K indirect halo illumination casting dramatic gallery shadows after dusk.",
      featured: true,
      sortOrder: 4,
    },
  ];

  const categories: Record<string, string> = {};
  for (const cat of categoriesData) {
    const upserted = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
    categories[cat.slug] = upserted.id;
  }

  // 3. Products (10 Luxury 3D Wall Clocks)
  const productsData = [
    {
      name: "Velora Sovereign Ring",
      slug: "velora-sovereign-ring",
      sku: "VEL-MON-001",
      shortDescription: "Flagship cantilevered dual-ring timepiece in anodized steel and champagne accents.",
      description:
        "Our signature architectural centerpiece. Two intersecting machined rings float 38mm off the wall surface on concealed brass standoffs, creating shifting crescent shadows throughout the day.",
      price: 480,
      salePrice: 420,
      stock: 18,
      status: "PUBLISHED",
      featured: true,
      clockStylePreset: "minimalist_ring",
      categoryId: categories["monolith-metal"],
      specs: {
        movement: "Japanese Seiko Ultra-Silent Sweep (<12dB)",
        depth: "38mm Floating Projection",
        material: "CNC Anodized Aluminum & Brushed Brass",
        warranty: "5-Year International Horology Warranty",
      },
      variants: [
        { finishName: "Obsidian Matte", colorHex: "#18181B", size: "40cm", priceDelta: 0, stock: 7, sku: "VEL-MON-001-OBS-40" },
        { finishName: "Obsidian Matte", colorHex: "#18181B", size: "60cm", priceDelta: 90, stock: 6, sku: "VEL-MON-001-OBS-60" },
        { finishName: "Brushed Champagne", colorHex: "#C9A46A", size: "60cm", priceDelta: 110, stock: 3, sku: "VEL-MON-001-CHM-60" },
        { finishName: "Brushed Titanium", colorHex: "#A1A1AA", size: "80cm", priceDelta: 180, stock: 2, sku: "VEL-MON-001-TIT-80" },
      ],
    },
    {
      name: "Aurelia Solis Sunburst",
      slug: "aurelia-solis-sunburst",
      sku: "VEL-AUR-002",
      shortDescription: "Twenty-four faceted solid brass rays radiating from a recessed obsidian core.",
      description:
        "Inspired by mid-century kinetic sculpture, each tapered brass ray is individually chamfered to catch ambient room light from every viewing angle.",
      price: 590,
      salePrice: null,
      stock: 12,
      status: "PUBLISHED",
      featured: true,
      clockStylePreset: "sunburst_brass",
      categoryId: categories["aurelia-brass"],
      specs: {
        movement: "German High-Torque Silent Quartz (<14dB)",
        depth: "44mm Multi-Plane Relief",
        material: "Solid Brushed C360 Brass & Matte Steel",
        warranty: "5-Year International Horology Warranty",
      },
      variants: [
        { finishName: "Champagne Gold", colorHex: "#C9A46A", size: "60cm", priceDelta: 0, stock: 5, sku: "VEL-AUR-002-GLD-60" },
        { finishName: "Champagne Gold", colorHex: "#C9A46A", size: "80cm", priceDelta: 140, stock: 4, sku: "VEL-AUR-002-GLD-80" },
        { finishName: "Antique Bronze", colorHex: "#785A3C", size: "60cm", priceDelta: 30, stock: 3, sku: "VEL-AUR-002-BRZ-60" },
      ],
    },
    {
      name: "Krono Fluted Atelier",
      slug: "krono-fluted-atelier",
      sku: "VEL-NOR-003",
      shortDescription: "Hand-turned American black walnut dial with 3D radial fluting and brass batons.",
      description:
        "Acoustic warmth meets sculptural precision. Thirty-six radial flutes are carved into solid kiln-dried walnut, finished with natural tung oil and framed by a hairline brass bezel.",
      price: 440,
      salePrice: 395,
      stock: 15,
      status: "PUBLISHED",
      featured: true,
      clockStylePreset: "fluted_walnut",
      categoryId: categories["nordic-sculpt"],
      specs: {
        movement: "Ultra-Quiet Continuous Sweep (<13dB)",
        depth: "42mm Sculpted Timber Relief",
        material: "American Black Walnut & Satin Brass",
        warranty: "5-Year International Horology Warranty",
      },
      variants: [
        { finishName: "Smoked Walnut", colorHex: "#5C3D2E", size: "40cm", priceDelta: 0, stock: 6, sku: "VEL-NOR-003-WAL-40" },
        { finishName: "Smoked Walnut", colorHex: "#5C3D2E", size: "60cm", priceDelta: 85, stock: 5, sku: "VEL-NOR-003-WAL-60" },
        { finishName: "Nordic White Oak", colorHex: "#C7B299", size: "60cm", priceDelta: 75, stock: 4, sku: "VEL-NOR-003-OAK-60" },
      ],
    },
    {
      name: "Lumina Eclipse Halo",
      slug: "lumina-eclipse-halo",
      sku: "VEL-LUM-004",
      shortDescription: "Backlit 2700K architectural halo wall clock with floating matte eclipse disc.",
      description:
        "An ambient lighting fixture and precision timepiece in one. Warm dimmable LEDs housed behind the floating monolith dial project a soft lunar corona onto your wall.",
      price: 650,
      salePrice: null,
      stock: 9,
      status: "PUBLISHED",
      featured: true,
      clockStylePreset: "led_halo",
      categoryId: categories["lumina-acrylic"],
      specs: {
        movement: "Silent Sweep + Touch-Dimmer 2700K LED",
        depth: "48mm Floating Corona Mount",
        material: "Optical Smoked Acrylic & Anodized Alloy",
        warranty: "5-Year Warranty (LED + Movement)",
      },
      variants: [
        { finishName: "Obsidian / Warm Amber", colorHex: "#141416", size: "60cm", priceDelta: 0, stock: 5, sku: "VEL-LUM-004-AMB-60" },
        { finishName: "Obsidian / Warm Amber", colorHex: "#141416", size: "80cm", priceDelta: 150, stock: 2, sku: "VEL-LUM-004-AMB-80" },
        { finishName: "Frosted Alabaster", colorHex: "#E7E2D8", size: "60cm", priceDelta: 40, stock: 2, sku: "VEL-LUM-004-ALA-60" },
      ],
    },
    {
      name: "Apex Floating Numerals",
      slug: "apex-floating-numerals",
      sku: "VEL-MON-005",
      shortDescription: "Elevated 3D Roman & baton markers suspended in tiered architectural depth.",
      description:
        "Designed for double-height foyers and gallery walls, Apex separates its extruded aluminum numerals across three elevation planes for unmistakable depth.",
      price: 390,
      salePrice: null,
      stock: 22,
      status: "PUBLISHED",
      featured: false,
      clockStylePreset: "floating_numerals",
      categoryId: categories["monolith-metal"],
      specs: {
        movement: "Japanese Silent Sweep (<12dB)",
        depth: "32mm Multi-Tier Projection",
        material: "Bead-Blasted 6061 Aluminum",
        warranty: "5-Year International Horology Warranty",
      },
      variants: [
        { finishName: "Matte Charcoal", colorHex: "#27272A", size: "40cm", priceDelta: 0, stock: 10, sku: "VEL-MON-005-CHR-40" },
        { finishName: "Matte Charcoal", colorHex: "#27272A", size: "60cm", priceDelta: 70, stock: 7, sku: "VEL-MON-005-CHR-60" },
        { finishName: "Brushed Silver", colorHex: "#D4D4D8", size: "80cm", priceDelta: 130, stock: 5, sku: "VEL-MON-005-SLV-80" },
      ],
    },
    {
      name: "Aurelia Meridian Orb",
      slug: "aurelia-meridian-orb",
      sku: "VEL-AUR-006",
      shortDescription: "Intersecting brass meridian rings framing a suspended champagne center hub.",
      description:
        "Inspired by astronomical armillary spheres, Meridian Orb pairs razor-thin brushed brass ellipses with balanced counterweighted hands.",
      price: 540,
      salePrice: 490,
      stock: 4,
      status: "PUBLISHED",
      featured: false,
      clockStylePreset: "minimalist_ring",
      categoryId: categories["aurelia-brass"],
      specs: {
        movement: "German Silent Sweep (<14dB)",
        depth: "40mm Open-Frame Depth",
        material: "Solid Satin Brass",
        warranty: "5-Year International Horology Warranty",
      },
      variants: [
        { finishName: "Satin Brass", colorHex: "#C9A46A", size: "60cm", priceDelta: 0, stock: 2, sku: "VEL-AUR-006-BRS-60" },
        { finishName: "Burnished Gold", colorHex: "#B58947", size: "80cm", priceDelta: 120, stock: 2, sku: "VEL-AUR-006-GLD-80" },
      ],
    },
    {
      name: "Fjord Architectural Timber",
      slug: "fjord-architectural-timber",
      sku: "VEL-NOR-007",
      shortDescription: "Minimalist beveled ash ring with floating matte black indices.",
      description:
        "A serene study in Scandinavian proportion. Fjord pairs pale European ash with precision-cast matte black aluminum hands for effortless legibility.",
      price: 360,
      salePrice: null,
      stock: 19,
      status: "PUBLISHED",
      featured: false,
      clockStylePreset: "fluted_walnut",
      categoryId: categories["nordic-sculpt"],
      specs: {
        movement: "Silent Sweep (<12dB)",
        depth: "34mm Beveled Frame",
        material: "European White Ash & Anodized Alloy",
        warranty: "5-Year International Horology Warranty",
      },
      variants: [
        { finishName: "Natural Ash", colorHex: "#D6C5AE", size: "40cm", priceDelta: 0, stock: 9, sku: "VEL-NOR-007-ASH-40" },
        { finishName: "Espresso Walnut", colorHex: "#4A3228", size: "60cm", priceDelta: 65, stock: 10, sku: "VEL-NOR-007-ESP-60" },
      ],
    },
    {
      name: "Vesper Dual-Shadow Dial",
      slug: "vesper-dual-shadow-dial",
      sku: "VEL-MON-008",
      shortDescription: "Stepped architectural dial with cantilevered floating numerals.",
      description:
        "Conceived for brutalist and minimalist interiors, Vesper layers matte graphite plates over concealed spacers to generate crisp geometric shadows.",
      price: 425,
      salePrice: null,
      stock: 3,
      status: "PUBLISHED",
      featured: false,
      clockStylePreset: "floating_numerals",
      categoryId: categories["monolith-metal"],
      specs: {
        movement: "Japanese High-Torque Sweep (<13dB)",
        depth: "36mm Stepped Relief",
        material: "Powder-Coated Steel & Brass",
        warranty: "5-Year International Horology Warranty",
      },
      variants: [
        { finishName: "Graphite Steel", colorHex: "#2E2E34", size: "60cm", priceDelta: 0, stock: 2, sku: "VEL-MON-008-GRP-60" },
        { finishName: "Obsidian Matte", colorHex: "#0B0B0D", size: "80cm", priceDelta: 110, stock: 1, sku: "VEL-MON-008-OBS-80" },
      ],
    },
    {
      name: "Lumina Prisma Backlit",
      slug: "lumina-prisma-backlit",
      sku: "VEL-LUM-009",
      shortDescription: "Edge-lit crystal acrylic ring with cordless rechargeable lithium core.",
      description:
        "Zero visible cords. Lumina Prisma conceals a high-density rechargeable cell lasting 90 days per USB-C charge while bathing surrounding stone or plaster in warm light.",
      price: 680,
      salePrice: 610,
      stock: 8,
      status: "PUBLISHED",
      featured: true,
      clockStylePreset: "led_halo",
      categoryId: categories["lumina-acrylic"],
      specs: {
        movement: "Silent Sweep + Cordless 90-Day Halo LED",
        depth: "45mm Diffused Rim",
        material: "Cast Optical Acrylic & Brushed Champagne",
        warranty: "5-Year International Horology Warranty",
      },
      variants: [
        { finishName: "Champagne Rim", colorHex: "#C9A46A", size: "60cm", priceDelta: 0, stock: 5, sku: "VEL-LUM-009-CHM-60" },
        { finishName: "Smoked Onyx", colorHex: "#1C1C21", size: "80cm", priceDelta: 140, stock: 3, sku: "VEL-LUM-009-ONX-80" },
      ],
    },
    {
      name: "Aurelia Zenith Radial",
      slug: "aurelia-zenith-radial",
      sku: "VEL-AUR-010",
      shortDescription: "Prototype gallery edition sunburst clock in hand-patinated gold leaf.",
      description:
        "A collector-grade sculptural study featuring elongated radial indices and a hand-burnished champagne hub. Currently curated for bespoke residential commissions.",
      price: 720,
      salePrice: null,
      stock: 5,
      status: "DRAFT",
      featured: false,
      clockStylePreset: "sunburst_brass",
      categoryId: categories["aurelia-brass"],
      specs: {
        movement: "Swiss-Spec Silent Sweep (<11dB)",
        depth: "50mm Gallery Projection",
        material: "Hand-Patinated Brass & Obsidian",
        warranty: "Lifetime Collector Warranty",
      },
      variants: [
        { finishName: "Brushed Gold", colorHex: "#D4AF37", size: "80cm", priceDelta: 0, stock: 5, sku: "VEL-AUR-010-GLD-80" },
      ],
    },
  ];

  const createdProducts: Array<{ id: string; name: string; price: number; slug: string }> = [];
  for (const prod of productsData) {
    const existing = await prisma.product.findUnique({ where: { slug: prod.slug } });
    if (!existing) {
      const created = await prisma.product.create({
        data: {
          name: prod.name,
          slug: prod.slug,
          sku: prod.sku,
          shortDescription: prod.shortDescription,
          description: prod.description,
          price: prod.price,
          salePrice: prod.salePrice,
          stock: prod.stock,
          status: prod.status,
          featured: prod.featured,
          clockStylePreset: prod.clockStylePreset,
          categoryId: prod.categoryId,
          specs: prod.specs,
          variants: {
            create: prod.variants,
          },
        },
      });
      createdProducts.push({ id: created.id, name: created.name, price: created.salePrice ?? created.price, slug: created.slug });
    } else {
      createdProducts.push({ id: existing.id, name: existing.name, price: existing.salePrice ?? existing.price, slug: existing.slug });
    }
  }

  // 4. Coupons (2 Coupons)
  await prisma.coupon.upsert({
    where: { code: "VELORA15" },
    update: {},
    create: {
      code: "VELORA15",
      discountType: "PERCENT",
      value: 15,
      minOrderAmount: 0,
      usageLimit: 500,
      usedCount: 12,
      active: true,
      expiresAt: new Date("2027-12-31T23:59:59Z"),
    },
  });

  await prisma.coupon.upsert({
    where: { code: "WELCOME25" },
    update: {},
    create: {
      code: "WELCOME25",
      discountType: "FIXED",
      value: 25,
      minOrderAmount: 150,
      usageLimit: 300,
      usedCount: 8,
      active: true,
      expiresAt: new Date("2027-12-31T23:59:59Z"),
    },
  });

  // 5. Sample Orders (5 Orders across statuses)
  const existingOrders = await prisma.order.count();
  if (existingOrders === 0 && createdProducts.length >= 5) {
    const sampleOrders = [
      {
        orderNumber: "VEL-1001",
        customerName: "Elena Vance",
        customerEmail: "elena.vance@atelier.co",
        customerPhone: "+1 (415) 890-4412",
        shippingAddress: "742 Pacific Heights Blvd, Suite 4B",
        city: "San Francisco",
        country: "United States",
        paymentMethod: "CARD",
        orderStatus: "COMPLETED",
        subtotal: 510,
        discount: 76.5,
        shippingCost: 0,
        total: 433.5,
        couponCode: "VELORA15",
        notes: "White-glove concierge delivery requested.",
        items: [
          {
            productId: createdProducts[0].id,
            productName: createdProducts[0].name,
            variantLabel: "Obsidian Matte · 60cm",
            quantity: 1,
            unitPrice: 510,
          },
        ],
      },
      {
        orderNumber: "VEL-1002",
        customerName: "Marcus Sterling",
        customerEmail: "m.sterling@kensington-arch.uk",
        customerPhone: "+44 20 7946 0821",
        shippingAddress: "18 Holland Park Avenue",
        city: "London",
        country: "United Kingdom",
        paymentMethod: "CARD",
        orderStatus: "SHIPPED",
        subtotal: 590,
        discount: 0,
        shippingCost: 0,
        total: 590,
        couponCode: null,
        notes: null,
        items: [
          {
            productId: createdProducts[1].id,
            productName: createdProducts[1].name,
            variantLabel: "Champagne Gold · 60cm",
            quantity: 1,
            unitPrice: 590,
          },
        ],
      },
      {
        orderNumber: "VEL-1003",
        customerName: "Aria Chen",
        customerEmail: "aria@studioforma.design",
        customerPhone: "+1 (212) 555-0194",
        shippingAddress: "450 Mercer Street, Loft 6",
        city: "New York",
        country: "United States",
        paymentMethod: "CARD",
        orderStatus: "PROCESSING",
        subtotal: 650,
        discount: 25,
        shippingCost: 0,
        total: 625,
        couponCode: "WELCOME25",
        notes: "Include brass wall anchor kit for plaster walls.",
        items: [
          {
            productId: createdProducts[3].id,
            productName: createdProducts[3].name,
            variantLabel: "Obsidian / Warm Amber · 60cm",
            quantity: 1,
            unitPrice: 650,
          },
        ],
      },
      {
        orderNumber: "VEL-1004",
        customerName: "Tariq Al-Mansoor",
        customerEmail: "tariq@oasisdesign.ae",
        customerPhone: "+971 50 482 1190",
        shippingAddress: "Villa 14, Al Wasl Road, Jumeirah 1",
        city: "Dubai",
        country: "United Arab Emirates",
        paymentMethod: "COD",
        orderStatus: "PENDING",
        subtotal: 785,
        discount: 0,
        shippingCost: 0,
        total: 785,
        couponCode: null,
        notes: "Call 30 minutes prior to courier arrival.",
        items: [
          {
            productId: createdProducts[2].id,
            productName: createdProducts[2].name,
            variantLabel: "Smoked Walnut · 40cm",
            quantity: 1,
            unitPrice: 395,
          },
          {
            productId: createdProducts[4].id,
            productName: createdProducts[4].name,
            variantLabel: "Matte Charcoal · 40cm",
            quantity: 1,
            unitPrice: 390,
          },
        ],
      },
      {
        orderNumber: "VEL-1005",
        customerName: "Clara Lindqvist",
        customerEmail: "clara@nordichome.se",
        customerPhone: "+46 8 501 244 10",
        shippingAddress: "Strandvägen 29",
        city: "Stockholm",
        country: "Sweden",
        paymentMethod: "CARD",
        orderStatus: "CANCELLED",
        subtotal: 360,
        discount: 0,
        shippingCost: 0,
        total: 360,
        couponCode: null,
        notes: "Customer switched to 60cm walnut edition.",
        items: [
          {
            productId: createdProducts[6].id,
            productName: createdProducts[6].name,
            variantLabel: "Natural Ash · 40cm",
            quantity: 1,
            unitPrice: 360,
          },
        ],
      },
    ];

    for (let i = 0; i < sampleOrders.length; i++) {
      const ord = sampleOrders[i];
      const createdAt = new Date(Date.now() - (4 - i) * 86400000 * 2);
      await prisma.order.create({
        data: {
          orderNumber: ord.orderNumber,
          customerName: ord.customerName,
          customerEmail: ord.customerEmail,
          customerPhone: ord.customerPhone,
          shippingAddress: ord.shippingAddress,
          city: ord.city,
          country: ord.country,
          paymentMethod: ord.paymentMethod,
          orderStatus: ord.orderStatus,
          subtotal: ord.subtotal,
          discount: ord.discount,
          shippingCost: ord.shippingCost,
          total: ord.total,
          couponCode: ord.couponCode,
          notes: ord.notes,
          createdAt,
          items: { create: ord.items },
        },
      });
    }
  }

  // 6. Verified Reviews (6 Reviews + 1 Pending for Moderation)
  const existingReviews = await prisma.review.count();
  if (existingReviews === 0 && createdProducts.length >= 6) {
    await prisma.review.createMany({
      data: [
        {
          productId: createdProducts[0].id,
          authorName: "Elena V.",
          rating: 5,
          comment: "The floating shadow gap against our Venetian plaster wall looks like a museum installation. Dead silent even at 2 AM.",
          roomStyle: "Minimalist Penthouse",
          verified: true,
          status: "APPROVED",
        },
        {
          productId: createdProducts[1].id,
          authorName: "Marcus S.",
          rating: 5,
          comment: "The brushed champagne brass catches late afternoon sunlight effortlessly. Heavy, architectural build quality.",
          roomStyle: "Georgian Townhouse",
          verified: true,
          status: "APPROVED",
        },
        {
          productId: createdProducts[2].id,
          authorName: "Soren H.",
          rating: 5,
          comment: "The fluted walnut texture pairs beautifully with our white oak cabinetry. Packaging and mounting template made installation trivial.",
          roomStyle: "Nordic Studio",
          verified: true,
          status: "APPROVED",
        },
        {
          productId: createdProducts[3].id,
          authorName: "Aria C.",
          rating: 5,
          comment: "The 2700K halo turns our concrete dining wall into a warm focal point every evening. Zero audible ticking.",
          roomStyle: "SoHo Industrial Loft",
          verified: true,
          status: "APPROVED",
        },
        {
          productId: createdProducts[4].id,
          authorName: "Julian R.",
          rating: 4,
          comment: "Crisp 3D numerals in 60cm proportion. Looks commanding above our travertine console.",
          roomStyle: "Modernist Residence",
          verified: true,
          status: "APPROVED",
        },
        {
          productId: createdProducts[8].id,
          authorName: "Nadia K.",
          rating: 5,
          comment: "Cordless backlit design is genius. We hung it over our limestone fireplace with no wires showing.",
          roomStyle: "Contemporary Villa",
          verified: true,
          status: "APPROVED",
        },
        {
          productId: createdProducts[0].id,
          authorName: "Devon M.",
          rating: 5,
          comment: "Just mounted the 80cm Titanium Sovereign Ring in our studio lobby—clients ask about it daily.",
          roomStyle: "Architecture Studio",
          verified: true,
          status: "PENDING",
        },
      ],
    });
  }

  // 7. StoreBlocks (Gutenberg-style Homepage Customizer)
  const defaultBlocks = [
    {
      blockKey: "announcement_bar",
      title: "Announcement Bar",
      visible: true,
      sortOrder: 1,
      content: {
        text: "Complimentary Insured Express Shipping Over $250 · Use Code VELORA15 for 15% Off",
        badge: "ATELIER EDITION",
        bgColor: "#151518",
        accentColor: "#C9A46A",
      },
    },
    {
      blockKey: "hero_section",
      title: "Hero 3D Showcase",
      visible: true,
      sortOrder: 2,
      content: {
        eyebrow: "ARCHITECTURAL HOROLOGY · 2026 COLLECTION",
        headline: "Sculpting Time in Three Dimensions.",
        subheadline:
          "Precision-milled metal, hand-brushed champagne brass, and acoustic walnut timepieces engineered with whisper-quiet sweep movements.",
        primaryCta: "Explore Collection",
        secondaryCta: "Preview on Your Wall",
        featuredPreset: "minimalist_ring",
      },
    },
    {
      blockKey: "featured_collections",
      title: "Curated Collections Grid",
      visible: true,
      sortOrder: 3,
      content: {
        eyebrow: "THE ATELIER SERIES",
        headline: "Four Architectural Disciplines",
        subheadline: "Each collection explores shadow, elevation, and tactile materiality.",
      },
    },
    {
      blockKey: "catalog_section",
      title: "Interactive Product Catalog",
      visible: true,
      sortOrder: 4,
      content: {
        eyebrow: "CURATED OBJECTS",
        headline: "Signature 3D Wall Clocks",
        subheadline: "Switch finishes live, inspect proportions, and curate your interior.",
      },
    },
    {
      blockKey: "wall_visualizer_banner",
      title: "Interactive Wall Studio",
      visible: true,
      sortOrder: 5,
      content: {
        eyebrow: "LIVE STUDIO CONFIGURATOR",
        headline: "Preview Every Shadow on Your Wall.",
        subheadline:
          "Test scale, finish, and wall materiality against Warm Plaster, Charcoal Concrete, Fluted Oak, and Carrara Marble in real time.",
        ctaLabel: "Launch Full Studio",
      },
    },
    {
      blockKey: "craftsmanship_section",
      title: "Craftsmanship & Reviews",
      visible: true,
      sortOrder: 6,
      content: {
        eyebrow: "ZERO-DECIBEL PRECISION",
        headline: "Engineered for Silence. Sculpted for Light.",
        subheadline:
          "Every Velora timepiece combines a <15dB continuous sweep quartz caliber with CNC-chamfered contours and a 5-year international warranty.",
        statOneLabel: "Acoustic Rating",
        statOneValue: "< 12 dB",
        statTwoLabel: "Wall Projection",
        statTwoValue: "38–50 mm",
        statThreeLabel: "Warranty Coverage",
        statThreeValue: "5 Years",
      },
    },
  ];

  for (const blk of defaultBlocks) {
    await prisma.storeBlock.upsert({
      where: { blockKey: blk.blockKey },
      update: {},
      create: blk,
    });
  }

  // 8. Store Settings
  const defaultSettings = [
    { key: "store_name", value: "Velora Clocks" },
    { key: "store_tagline", value: "Architectural 3D Horology" },
    { key: "default_currency", value: "USD" },
    { key: "free_shipping_threshold", value: "250" },
    { key: "flat_shipping_cost", value: "25" },
    { key: "tax_rate", value: "0" },
    { key: "contact_email", value: "concierge@veloraclocks.com" },
    { key: "support_phone", value: "+1 (800) 555-0199" },
  ];

  for (const setting of defaultSettings) {
    await prisma.storeSetting.upsert({
      where: { key: setting.key },
      update: {},
      create: setting,
    });
  }

  console.log("Velora Clocks seed complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
