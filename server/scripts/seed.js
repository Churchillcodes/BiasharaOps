import path from "node:path";
import { fileURLToPath } from "node:url";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { env } from "../src/config/env.js";
import { connectDb } from "../src/config/db.js";
import { Business } from "../src/models/Business.js";
import { User } from "../src/models/User.js";
import { Category } from "../src/models/Category.js";
import { Product } from "../src/models/Product.js";
import { Customer } from "../src/models/Customer.js";
import { InventoryMovement } from "../src/models/InventoryMovement.js";
import { Inquiry } from "../src/models/Inquiry.js";
import { Sale } from "../src/models/Sale.js";
import { AuditLog } from "../src/models/AuditLog.js";
import { ACCOUNT_TYPES, ROLES } from "../src/constants/roles.js";
import {
  BUSINESS_STATUSES,
  INQUIRY_SOURCES,
  INQUIRY_STATUSES,
} from "../src/constants/statuses.js";
import * as productsService from "../src/modules/products/products.service.js";
import * as inquiriesService from "../src/modules/inquiries/inquiries.service.js";
import * as salesService from "../src/modules/sales/sales.service.js";
import { logger } from "../src/utils/logger.js";

// Demo-only password shared across all seeded accounts.
export const DEMO_PASSWORD = "DemoPassword123!";

function daysAgo(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
}

export async function seedDatabase({ reset = false } = {}) {
  if (reset) {
    await Promise.all([
      Business.deleteMany({}),
      User.deleteMany({}),
      Category.deleteMany({}),
      Product.deleteMany({}),
      Customer.deleteMany({}),
      InventoryMovement.deleteMany({}),
      Inquiry.deleteMany({}),
      Sale.deleteMany({}),
      AuditLog.deleteMany({}),
    ]);
  }

  const existingPlatform = await User.findOne({ email: "platform@boms.test" });
  if (existingPlatform && !reset) {
    return { skipped: true };
  }

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  const platformAdmin = await User.create({
    fullName: "Platform Operator",
    email: "platform@boms.test",
    passwordHash,
    accountType: ACCOUNT_TYPES.PLATFORM,
    role: ROLES.PLATFORM_ADMIN,
    businessId: null,
    isActive: true,
  });

  // --- Business A: Hardware & Building Supplies (Active) ---
  const bizA = await Business.create({
    name: "Kiambu Hardware & Supplies",
    type: "Hardware & Building Supplies",
    email: "admin@kiambuhardware.test",
    phone: "0712 345 678",
    status: BUSINESS_STATUSES.ACTIVE,
  });

  const adminA = await User.create({
    fullName: "Grace Wanjiku",
    email: "admin@kiambuhardware.test",
    passwordHash,
    accountType: ACCOUNT_TYPES.BUSINESS,
    role: ROLES.BUSINESS_ADMIN,
    businessId: bizA._id,
  });
  const staffA1 = await User.create({
    fullName: "Peter Kamau",
    email: "kamau@kiambuhardware.test",
    passwordHash,
    accountType: ACCOUNT_TYPES.BUSINESS,
    role: ROLES.STAFF,
    businessId: bizA._id,
  });
  const staffA2 = await User.create({
    fullName: "Esther Njeri",
    email: "njeri@kiambuhardware.test",
    passwordHash,
    accountType: ACCOUNT_TYPES.BUSINESS,
    role: ROLES.STAFF,
    businessId: bizA._id,
  });

  const catNamesA = [
    {
      name: "Cement & Masonry",
      description: "Portland cement, ballast, and lime",
    },
    {
      name: "Timber & Roofing",
      description: "Treated timber, iron sheets, and nails",
    },
    { name: "Plumbing & Pipes", description: "PVC pipes, taps, and fittings" },
    {
      name: "Paints & Finishes",
      description: "Interior and exterior paints and brushes",
    },
    {
      name: "Hand Tools",
      description: "Hammers, spanners, and measuring tools",
    },
  ];
  const catsA = [];
  for (const c of catNamesA) {
    catsA.push(await productsService.createCategory(bizA._id, c));
  }

  const productsSpecA = [
    {
      name: "Bamburi Cement 50kg",
      sku: "CEM-001",
      cat: 0,
      price: 820,
      stock: 60,
      threshold: 15,
    },
    {
      name: "Simba Cement 50kg",
      sku: "CEM-002",
      cat: 0,
      price: 790,
      stock: 12,
      threshold: 15,
    },
    {
      name: "Building Lime 25kg",
      sku: "CEM-003",
      cat: 0,
      price: 540,
      stock: 24,
      threshold: 8,
    },
    {
      name: "Waterproof Cement Additive 1L",
      sku: "CEM-004",
      cat: 0,
      price: 480,
      stock: 18,
      threshold: 5,
    },
    {
      name: "Treated Cypress Plank 4x2 (12ft)",
      sku: "TIM-001",
      cat: 1,
      price: 460,
      stock: 85,
      threshold: 20,
    },
    {
      name: "Box Profile Iron Sheet 3m (Gauge 30)",
      sku: "TIM-002",
      cat: 1,
      price: 1150,
      stock: 40,
      threshold: 12,
    },
    {
      name: "Roofing Nails 1kg Pack",
      sku: "TIM-003",
      cat: 1,
      price: 280,
      stock: 7,
      threshold: 10,
    },
    {
      name: "Wood Preservative 4L",
      sku: "TIM-004",
      cat: 1,
      price: 1650,
      stock: 14,
      threshold: 5,
    },
    {
      name: "PVC Pressure Pipe 1-inch (6m)",
      sku: "PLM-001",
      cat: 2,
      price: 620,
      stock: 34,
      threshold: 10,
    },
    {
      name: "Brass Bib Tap 1/2-inch",
      sku: "PLM-002",
      cat: 2,
      price: 550,
      stock: 25,
      threshold: 8,
    },
    {
      name: "PPR Elbow 25mm",
      sku: "PLM-003",
      cat: 2,
      price: 85,
      stock: 120,
      threshold: 30,
    },
    {
      name: "Thread Seal Tape (Pack of 5)",
      sku: "PLM-004",
      cat: 2,
      price: 180,
      stock: 6,
      threshold: 10,
    },
    {
      name: "Crown Silk Vinyl White 4L",
      sku: "PNT-001",
      cat: 3,
      price: 2450,
      stock: 22,
      threshold: 6,
    },
    {
      name: "Duracoat Weatherguard Cream 4L",
      sku: "PNT-002",
      cat: 3,
      price: 2700,
      stock: 16,
      threshold: 6,
    },
    {
      name: "Paint Roller 9-inch",
      sku: "PNT-003",
      cat: 3,
      price: 320,
      stock: 30,
      threshold: 8,
    },
    {
      name: "Turpentine Thinner 1L",
      sku: "PNT-004",
      cat: 3,
      price: 380,
      stock: 4,
      threshold: 8,
    },
    {
      name: "Claw Hammer 16oz Steel Handle",
      sku: "TLS-001",
      cat: 4,
      price: 750,
      stock: 19,
      threshold: 5,
    },
    {
      name: "Tape Measure 5m",
      sku: "TLS-002",
      cat: 4,
      price: 390,
      stock: 28,
      threshold: 8,
    },
    {
      name: "Spirit Level 24-inch",
      sku: "TLS-003",
      cat: 4,
      price: 980,
      stock: 11,
      threshold: 4,
    },
    {
      name: "Legacy Asbestos Sheet (Discontinued)",
      sku: "TIM-OLD",
      cat: 1,
      price: 900,
      stock: 0,
      threshold: 0,
      isActive: false,
    },
  ];

  const prodsA = [];
  for (const p of productsSpecA) {
    prodsA.push(
      await productsService.createProduct(bizA._id, adminA._id, {
        name: p.name,
        sku: p.sku,
        categoryId: catsA[p.cat]._id,
        sellingPrice: p.price,
        openingStock: p.stock,
        reorderThreshold: p.threshold,
        isActive: p.isActive ?? true,
      }),
    );
  }

  const customersSpecA = [
    { name: "Samuel Mwangi", phone: "0711 234 567", address: "Kiambu Town" },
    { name: "Beatrice Wambui", phone: "0722 345 678", address: "Ruaka" },
    { name: "Josephat Njoroge", phone: "0733 456 789", address: "Githunguri" },
    { name: "Lucy Muthoni", phone: "0701 567 890", address: "Ndumberi" },
    { name: "Daniel Kiprop", phone: "0714 678 901", address: "Limuru" },
    { name: "Catherine Nyambura", phone: "0725 789 012", address: "Kikuyu" },
    { name: "Patrick Karanja", phone: "0736 890 123", address: "Thindigua" },
    { name: "Mercy Wairimu", phone: "0718 901 234", address: "Banana Hill" },
    { name: "Stephen Gitau", phone: "0729 012 345", address: "Tigoni" },
    { name: "Agnes Wangari", phone: "0705 112 233", address: "Kasarani" },
    { name: "Brian Omondi", phone: "0717 223 344", address: "Kahawa West" },
    { name: "Jane Chebet", phone: "0726 334 455", address: "Ruiru" },
  ];
  const custsA = [];
  for (const c of customersSpecA) {
    custsA.push(await Customer.create({ ...c, businessId: bizA._id }));
  }

  const inquiriesSpecA = [
    {
      cust: 0,
      prod: 0,
      source: INQUIRY_SOURCES.WALK_IN,
      desc: "Asking bulk quote for 20 bags of Bamburi cement",
      status: "convert_and_complete",
      days: 24,
      qty: 10,
    },
    {
      cust: 1,
      prod: 5,
      source: INQUIRY_SOURCES.WHATSAPP,
      desc: "Needs 15 box profile iron sheets for rental extension",
      status: "convert_and_complete",
      days: 18,
      qty: 8,
    },
    {
      cust: 2,
      prod: 12,
      source: INQUIRY_SOURCES.PHONE,
      desc: "Crown Silk Vinyl 4L paint for 3-bedroom house",
      status: "convert_and_complete",
      days: 11,
      qty: 4,
    },
    {
      cust: 3,
      prod: 8,
      source: INQUIRY_SOURCES.WALK_IN,
      desc: "PVC pressure pipes for garden irrigation line",
      status: INQUIRY_STATUSES.NEW,
      days: 2,
    },
    {
      cust: 4,
      prod: 16,
      source: INQUIRY_SOURCES.PHONE,
      desc: "Looking for 4 claw hammers for site crew",
      status: INQUIRY_STATUSES.NEW,
      days: 1,
    },
    {
      cust: 5,
      prod: 4,
      source: INQUIRY_SOURCES.WHATSAPP,
      desc: "Price check on 30 cypress planks 4x2",
      status: INQUIRY_STATUSES.IN_PROGRESS,
      days: 4,
    },
    {
      cust: 6,
      prod: 13,
      source: INQUIRY_SOURCES.WALK_IN,
      desc: "Checking exterior cream paint availability",
      status: INQUIRY_STATUSES.IN_PROGRESS,
      days: 3,
    },
    {
      cust: 7,
      prod: 9,
      source: INQUIRY_SOURCES.OTHER,
      desc: "Needed brass bib taps, opted for another supplier",
      status: INQUIRY_STATUSES.CLOSED,
      days: 15,
    },
    {
      cust: 8,
      prod: 2,
      source: INQUIRY_SOURCES.PHONE,
      desc: "Building lime estimate for boundary wall",
      status: INQUIRY_STATUSES.CLOSED,
      days: 9,
    },
    {
      cust: 9,
      prod: 17,
      source: INQUIRY_SOURCES.WALK_IN,
      desc: "Needs 5m tape measures and spirit level",
      status: INQUIRY_STATUSES.NEW,
      days: 0,
    },
  ];

  for (const item of inquiriesSpecA) {
    const inq = await inquiriesService.createInquiry(bizA._id, staffA1._id, {
      customerId: custsA[item.cust]._id.toString(),
      productId: prodsA[item.prod]._id.toString(),
      source: item.source,
      description: item.desc,
    });

    if (
      item.status === INQUIRY_STATUSES.IN_PROGRESS ||
      item.status === INQUIRY_STATUSES.CLOSED
    ) {
      await inquiriesService.updateInquiry(bizA._id, inq._id, {
        status: item.status,
      });
    } else if (item.status === "convert_and_complete") {
      const draft = await inquiriesService.convertInquiry(
        bizA._id,
        staffA1._id,
        inq._id,
      );
      await salesService.updateSale(bizA._id, draft._id, {
        items: [
          { productId: prodsA[item.prod]._id.toString(), quantity: item.qty },
        ],
      });
      const completed = await salesService.completeSale(
        bizA._id,
        staffA1._id,
        draft._id,
      );
      await Sale.findByIdAndUpdate(completed._id, {
        completedAt: daysAgo(item.days),
        createdAt: daysAgo(item.days),
      });
    }
  }

  const directSalesSpecA = [
    {
      cust: 10,
      items: [
        { p: 0, q: 6 },
        { p: 6, q: 2 },
      ],
      days: 27,
      actor: staffA2._id,
    },
    {
      cust: 11,
      items: [
        { p: 4, q: 10 },
        { p: 17, q: 2 },
      ],
      days: 20,
      actor: adminA._id,
    },
    {
      cust: 0,
      items: [
        { p: 10, q: 15 },
        { p: 9, q: 3 },
      ],
      days: 14,
      actor: staffA1._id,
    },
    {
      cust: 3,
      items: [
        { p: 14, q: 4 },
        { p: 15, q: 2 },
      ],
      days: 7,
      actor: staffA2._id,
    },
    {
      cust: null,
      items: [
        { p: 1, q: 3 },
        { p: 11, q: 2 },
      ],
      days: 3,
      actor: staffA1._id,
    },
  ];

  for (const s of directSalesSpecA) {
    const draft = await salesService.createSale(bizA._id, s.actor, {
      customerId: s.cust !== null ? custsA[s.cust]._id.toString() : null,
      items: s.items.map((l) => ({
        productId: prodsA[l.p]._id.toString(),
        quantity: l.q,
      })),
    });
    const completed = await salesService.completeSale(
      bizA._id,
      s.actor,
      draft._id,
    );
    await Sale.findByIdAndUpdate(completed._id, {
      completedAt: daysAgo(s.days),
      createdAt: daysAgo(s.days),
    });
  }

  // 1 draft sale for Business A
  await salesService.createSale(bizA._id, staffA1._id, {
    customerId: custsA[5]._id.toString(),
    items: [
      { productId: prodsA[4]._id.toString(), quantity: 5 },
      { productId: prodsA[18]._id.toString(), quantity: 1 },
    ],
  });

  // --- Business B: Home & Kitchenware (Active, for isolation demo) ---
  const bizB = await Business.create({
    name: "Kisumu Kitchenware & Home",
    type: "Home & Kitchenware Retail",
    email: "admin@kisumukitchen.test",
    phone: "0723 456 789",
    status: BUSINESS_STATUSES.ACTIVE,
  });

  const adminB = await User.create({
    fullName: "Achieng Otieno",
    email: "admin@kisumukitchen.test",
    passwordHash,
    accountType: ACCOUNT_TYPES.BUSINESS,
    role: ROLES.BUSINESS_ADMIN,
    businessId: bizB._id,
  });
  await User.create({
    fullName: "Kevin Ochieng",
    email: "otieno@kisumukitchen.test",
    passwordHash,
    accountType: ACCOUNT_TYPES.BUSINESS,
    role: ROLES.STAFF,
    businessId: bizB._id,
  });

  const catB1 = await productsService.createCategory(bizB._id, {
    name: "Cookware",
    description: "Sufurias, pans, and pressure cookers",
  });
  const catB2 = await productsService.createCategory(bizB._id, {
    name: "Tableware",
    description: "Dinner sets, flasks, and serving bowls",
  });

  const prodB1 = await productsService.createProduct(bizB._id, adminB._id, {
    name: "Heavy Gauge Sufuria Set (5-Piece)",
    sku: "KIT-001",
    categoryId: catB1._id,
    sellingPrice: 3200,
    openingStock: 18,
    reorderThreshold: 5,
  });
  const prodB2 = await productsService.createProduct(bizB._id, adminB._id, {
    name: "Thermal Flask 2L Stainless",
    sku: "KIT-002",
    categoryId: catB2._id,
    sellingPrice: 1450,
    openingStock: 4,
    reorderThreshold: 6,
  });

  const custB1 = await Customer.create({
    businessId: bizB._id,
    name: "Millicent Auma",
    phone: "0734 555 111",
    address: "Milimani, Kisumu",
  });

  await inquiriesService.createInquiry(bizB._id, adminB._id, {
    customerId: custB1._id.toString(),
    productId: prodB1._id.toString(),
    source: INQUIRY_SOURCES.WHATSAPP,
    description: "Wants 2 sets of heavy gauge sufurias for catering",
  });

  const saleB = await salesService.createSale(bizB._id, adminB._id, {
    customerId: custB1._id.toString(),
    items: [{ productId: prodB2._id.toString(), quantity: 2 }],
  });
  await salesService.completeSale(bizB._id, adminB._id, saleB._id);

  // --- Business C: Suspended ---
  const bizC = await Business.create({
    name: "Eldoret Agrovet & Supplies",
    type: "Agrovet & Farm Supplies",
    email: "admin@eldoretagro.test",
    phone: "0744 888 999",
    status: BUSINESS_STATUSES.SUSPENDED,
  });

  await User.create({
    fullName: "Kipchoge Ruto",
    email: "admin@eldoretagro.test",
    passwordHash,
    accountType: ACCOUNT_TYPES.BUSINESS,
    role: ROLES.BUSINESS_ADMIN,
    businessId: bizC._id,
  });

  await AuditLog.create([
    {
      actorId: platformAdmin._id,
      actorRole: platformAdmin.role,
      action: "BUSINESS_CREATED",
      businessId: bizA._id,
      targetType: "Business",
      targetId: bizA._id,
      metadata: { name: bizA.name, status: BUSINESS_STATUSES.ONBOARDING },
    },
    {
      actorId: platformAdmin._id,
      actorRole: platformAdmin.role,
      action: "INITIAL_ADMIN_CREATED",
      businessId: bizA._id,
      targetType: "User",
      targetId: adminA._id,
      metadata: { email: adminA.email, role: ROLES.BUSINESS_ADMIN },
    },
    {
      actorId: platformAdmin._id,
      actorRole: platformAdmin.role,
      action: "BUSINESS_STATUS_CHANGED",
      businessId: bizA._id,
      targetType: "Business",
      targetId: bizA._id,
      metadata: {
        from: BUSINESS_STATUSES.ONBOARDING,
        to: BUSINESS_STATUSES.ACTIVE,
      },
    },
    {
      actorId: platformAdmin._id,
      actorRole: platformAdmin.role,
      action: "BUSINESS_STATUS_CHANGED",
      businessId: bizC._id,
      targetType: "Business",
      targetId: bizC._id,
      metadata: {
        from: BUSINESS_STATUSES.ACTIVE,
        to: BUSINESS_STATUSES.SUSPENDED,
      },
    },
  ]);

  return { skipped: false };
}

async function runCli() {
  const reset = process.argv.includes("--reset");
  await connectDb(env.MONGODB_URI);
  const result = await seedDatabase({ reset });

  if (result.skipped) {
    logger.info(
      "Database already seeded. Run with --reset to drop and recreate.",
    );
  } else {
    logger.info("Seed completed.");
  }

  logger.info(
    `Demo credentials (demo-only, password for all: ${DEMO_PASSWORD}):`,
  );
  logger.info("  Platform Admin:   platform@boms.test");
  logger.info("  Business A Admin: admin@kiambuhardware.test");
  logger.info(
    "  Business A Staff: kamau@kiambuhardware.test / njeri@kiambuhardware.test",
  );
  logger.info("  Business B Admin: admin@kisumukitchen.test");
  logger.info("  Business B Staff: otieno@kisumukitchen.test");
  logger.info("  Business C (Suspended): admin@eldoretagro.test");

  await mongoose.disconnect();
}

const isDirectRun =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  runCli().catch((err) => {
    logger.error(err.message);
    process.exit(1);
  });
}
