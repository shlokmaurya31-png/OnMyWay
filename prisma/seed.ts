/**
 * Seeds realistic Indian demo data so every dashboard has something to show
 * out of the box: cities, a full service catalog, customers, providers
 * across categories, bookings in every status, reviews, payments, a
 * recurring subscription or two, and one KYC submission per pipeline stage.
 *
 * Safe to re-run — it wipes and recreates all data in FK-safe order.
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { encryptField, lastFour } from "../src/lib/security/encryption";

const prisma = new PrismaClient();

const PASSWORD = "Password123";

async function wipe() {
  const tables = [
    "auditLog",
    "riskFlag",
    "supportTicketMessage",
    "supportTicket",
    "dispute",
    "message",
    "conversation",
    "notification",
    "customerReview",
    "reviewResponse",
    "review",
    "bookingQuote",
    "bookingItem",
    "transaction",
    "invoice",
    "payment",
    "payout",
    "booking",
    "subscription",
    "recurringBooking",
    "providerAvailability",
    "providerTimeOff",
    "serviceArea",
    "providerService",
    "document",
    "kYC",
    "savedProvider",
    "address",
    "customer",
    "household",
    "provider",
    "commission",
    "service",
    "serviceCategory",
    "city",
    "rolePermission",
    "admin",
    "role",
    "permission",
    "user",
  ] as const;

  for (const table of tables) {
    // @ts-expect-error dynamic model access is intentional for a generic wipe
    await prisma[table].deleteMany();
  }
}

async function main() {
  console.log("Wiping existing data…");
  await wipe();

  const passwordHash = await bcrypt.hash(PASSWORD, 10);

  // ── Cities ──────────────────────────────────────────────────────────
  console.log("Seeding cities…");
  const cityNames = [
    { name: "Delhi NCR", state: "Delhi" },
    { name: "Mumbai", state: "Maharashtra" },
    { name: "Bangalore", state: "Karnataka" },
    { name: "Hyderabad", state: "Telangana" },
    { name: "Chennai", state: "Tamil Nadu" },
    { name: "Pune", state: "Maharashtra" },
    { name: "Kolkata", state: "West Bengal" },
    { name: "Ahmedabad", state: "Gujarat" },
  ];
  const cities = await Promise.all(
    cityNames.map((c) => prisma.city.create({ data: { name: c.name, state: c.state } }))
  );
  const cityByName = new Map(cities.map((c) => [c.name, c]));

  // ── Service categories & services ──────────────────────────────────
  console.log("Seeding service categories & catalog…");

  const filterField = (key: string, label: string, options: string[]) => ({
    key,
    label,
    type: "select",
    options,
    filterable: true,
  });

  const categoryDefs = [
    {
      name: "Home",
      icon: "Home",
      services: [
        { name: "Appliance Installation", unit: "per visit", priceType: "FIXED", basePrice: 499 },
        { name: "CCTV Installation", unit: "per camera", priceType: "FIXED", basePrice: 1499 },
        { name: "Home Security Setup", unit: "per visit", priceType: "QUOTE", basePrice: null },
        { name: "Solar Panel Maintenance", unit: "per visit", priceType: "FIXED", basePrice: 999 },
      ],
    },
    {
      name: "Education",
      icon: "GraduationCap",
      services: [
        {
          name: "Home Tuition",
          unit: "per hour",
          priceType: "HOURLY",
          basePrice: 400,
          fieldsSchema: [
            filterField("class", "Class", ["6", "7", "8", "9", "10", "11", "12"]),
            filterField("board", "Board", ["CBSE", "ICSE", "State Board", "IB"]),
            filterField("subject", "Subject", ["Mathematics", "Physics", "Chemistry", "Biology", "English"]),
            filterField("mode", "Mode", ["Online", "Offline"]),
          ],
        },
        {
          name: "Music Lessons",
          unit: "per hour",
          priceType: "HOURLY",
          basePrice: 500,
          fieldsSchema: [filterField("instrument", "Instrument", ["Guitar", "Piano", "Tabla", "Vocals"])],
        },
        {
          name: "Coding for Kids",
          unit: "per hour",
          priceType: "HOURLY",
          basePrice: 600,
          fieldsSchema: [filterField("mode", "Mode", ["Online", "Offline"])],
        },
      ],
    },
    {
      name: "Daily Needs",
      icon: "Truck",
      services: [
        {
          name: "Newspaper Delivery",
          unit: "per month",
          priceType: "FIXED",
          basePrice: 350,
          fieldsSchema: [filterField("frequency", "Frequency", ["Daily", "Monday-Saturday", "Weekly"])],
        },
        { name: "Milk Delivery", unit: "per month", priceType: "FIXED", basePrice: 1800 },
        { name: "Maid / House Help", unit: "per month", priceType: "FIXED", basePrice: 3500 },
        { name: "Cook", unit: "per month", priceType: "FIXED", basePrice: 6000 },
        { name: "Driver", unit: "per month", priceType: "FIXED", basePrice: 12000 },
        { name: "Water Can Delivery", unit: "per can", priceType: "FIXED", basePrice: 60 },
      ],
    },
    {
      name: "Repairs",
      icon: "Wrench",
      services: [
        {
          name: "Electrician Visit",
          unit: "per visit",
          priceType: "FIXED",
          basePrice: 299,
          fieldsSchema: [
            filterField("serviceType", "Service type", ["Fan installation", "Wiring", "Switch repair", "Emergency repair"]),
          ],
        },
        { name: "Plumbing Visit", unit: "per visit", priceType: "FIXED", basePrice: 349 },
        { name: "Carpentry Visit", unit: "per visit", priceType: "FIXED", basePrice: 399 },
        {
          name: "AC Repair & Service",
          unit: "per visit",
          priceType: "FIXED",
          basePrice: 649,
          fieldsSchema: [filterField("issueType", "Issue type", ["No cooling", "Noise", "Gas refill", "Installation"])],
        },
        { name: "Washing Machine Repair", unit: "per visit", priceType: "FIXED", basePrice: 549 },
        { name: "Refrigerator Repair", unit: "per visit", priceType: "FIXED", basePrice: 599 },
        { name: "RO / Water Purifier Service", unit: "per visit", priceType: "FIXED", basePrice: 449 },
      ],
    },
    {
      name: "Cleaning",
      icon: "Sparkles",
      services: [
        { name: "Home Deep Cleaning", unit: "per visit", priceType: "FIXED", basePrice: 2499 },
        {
          name: "Regular Home Cleaning",
          unit: "per visit",
          priceType: "FIXED",
          basePrice: 599,
          fieldsSchema: [filterField("frequency", "Frequency", ["One-time", "Weekly", "Alternate days"])],
        },
        { name: "Pest Control", unit: "per visit", priceType: "FIXED", basePrice: 899 },
        { name: "Laundry Pickup & Drop", unit: "per kg", priceType: "FIXED", basePrice: 79 },
        { name: "Pack & Move", unit: "per move", priceType: "QUOTE", basePrice: null },
      ],
    },
    {
      name: "Personal Care",
      icon: "Scissors",
      services: [
        { name: "Salon at Home", unit: "per session", priceType: "FIXED", basePrice: 799 },
        { name: "Makeup Artist", unit: "per session", priceType: "FIXED", basePrice: 2999 },
        { name: "Physiotherapy Session", unit: "per session", priceType: "FIXED", basePrice: 799 },
      ],
    },
    {
      name: "Fitness",
      icon: "Dumbbell",
      services: [
        { name: "Personal Fitness Trainer", unit: "per session", priceType: "FIXED", basePrice: 499 },
        { name: "Yoga Instructor", unit: "per session", priceType: "FIXED", basePrice: 399 },
      ],
    },
    {
      name: "Professional",
      icon: "Briefcase",
      services: [
        { name: "CA / Accounting Consultation", unit: "per session", priceType: "FIXED", basePrice: 999 },
        { name: "Lawyer Consultation", unit: "per session", priceType: "FIXED", basePrice: 1499 },
        { name: "Interior Design Consultation", unit: "per session", priceType: "QUOTE", basePrice: null },
      ],
    },
    {
      name: "Events",
      icon: "PartyPopper",
      services: [
        { name: "Photographer", unit: "per event", priceType: "QUOTE", basePrice: null },
        { name: "Videographer", unit: "per event", priceType: "QUOTE", basePrice: null },
      ],
    },
    {
      name: "Technology",
      icon: "Laptop",
      services: [{ name: "Computer / Laptop Repair", unit: "per visit", priceType: "FIXED", basePrice: 449 }],
    },
    {
      name: "Automotive",
      icon: "Car",
      services: [
        { name: "Car Wash at Home", unit: "per wash", priceType: "FIXED", basePrice: 349 },
        { name: "Car Mechanic Visit", unit: "per visit", priceType: "FIXED", basePrice: 499 },
      ],
    },
    {
      name: "Pet Care",
      icon: "PawPrint",
      services: [
        { name: "Pet Walking", unit: "per walk", priceType: "FIXED", basePrice: 199 },
        { name: "Pet Grooming", unit: "per session", priceType: "FIXED", basePrice: 699 },
      ],
    },
  ];

  const services: Record<string, { id: string; categoryId: string; basePrice: number | null; priceType: string; unit: string; fieldsSchema: unknown }> = {};

  for (let i = 0; i < categoryDefs.length; i++) {
    const def = categoryDefs[i];
    const category = await prisma.serviceCategory.create({
      data: { name: def.name, slug: def.name.toLowerCase().replace(/\s+/g, "-"), icon: def.icon, sortOrder: i },
    });
    for (const s of def.services) {
      const service = await prisma.service.create({
        data: {
          categoryId: category.id,
          name: s.name,
          slug: `${category.slug}-${s.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
          priceType: s.priceType as never,
          basePrice: s.basePrice ?? undefined,
          unit: s.unit,
          fieldsSchema: (("fieldsSchema" in s ? s.fieldsSchema : []) ?? []) as never,
        },
      });
      services[s.name] = {
        id: service.id,
        categoryId: category.id,
        basePrice: s.basePrice,
        priceType: s.priceType,
        unit: s.unit,
        fieldsSchema: "fieldsSchema" in s ? s.fieldsSchema : [],
      };
    }
  }

  // ── Platform commission ────────────────────────────────────────────
  console.log("Seeding commission rules…");
  await prisma.commission.create({
    data: { scope: "GLOBAL", percentage: 15, description: "Platform default commission" },
  });
  await prisma.commission.create({
    data: {
      scope: "CATEGORY",
      categoryId: (await prisma.serviceCategory.findFirstOrThrow({ where: { name: "Education" } })).id,
      percentage: 10,
      description: "Lower commission to attract tutors",
    },
  });

  // ── Admin ───────────────────────────────────────────────────────────
  console.log("Seeding admin…");
  const superAdminRole = await prisma.role.create({ data: { name: "SUPER_ADMIN", description: "Full platform access" } });
  const adminUser = await prisma.user.create({
    data: {
      email: "admin@onmyway.in",
      phone: "9000000001",
      name: "Aisha Verma",
      passwordHash,
      role: "ADMIN",
      admin: { create: { title: "Platform Operations Lead", roleId: superAdminRole.id } },
    },
  });
  console.log(`  admin@onmyway.in / ${PASSWORD}`);

  // ── Customers ───────────────────────────────────────────────────────
  console.log("Seeding customers…");
  const customerSeed = [
    { name: "Priya Sharma", email: "priya@example.com", phone: "9810000001", city: "Delhi NCR", locality: "Rajouri Garden", pincode: "110027" },
    { name: "Rohan Mehta", email: "rohan@example.com", phone: "9810000002", city: "Mumbai", locality: "Andheri West", pincode: "400058" },
    { name: "Ananya Iyer", email: "ananya@example.com", phone: "9810000003", city: "Bangalore", locality: "Koramangala", pincode: "560034" },
    { name: "Vikram Singh", email: "vikram@example.com", phone: "9810000004", city: "Delhi NCR", locality: "Dwarka", pincode: "110075" },
    { name: "Sneha Reddy", email: "sneha@example.com", phone: "9810000005", city: "Hyderabad", locality: "Gachibowli", pincode: "500032" },
    { name: "Arjun Nair", email: "arjun@example.com", phone: "9810000006", city: "Chennai", locality: "T. Nagar", pincode: "600017" },
    { name: "Kavya Joshi", email: "kavya@example.com", phone: "9810000007", city: "Pune", locality: "Kothrud", pincode: "411038" },
    { name: "Aditya Kapoor", email: "aditya@example.com", phone: "9810000008", city: "Delhi NCR", locality: "Rohini", pincode: "110085" },
  ];

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const customers: any[] = [];
  for (const c of customerSeed) {
    const user = await prisma.user.create({
      data: {
        email: c.email,
        phone: c.phone,
        name: c.name,
        passwordHash,
        role: "CUSTOMER",
        customer: {
          create: {
            addresses: {
              create: {
                label: "Home",
                line1: `${Math.floor(Math.random() * 300) + 1}, ${c.locality} Main Road`,
                locality: c.locality,
                pincode: c.pincode,
                state: cityByName.get(c.city)!.state,
                cityId: cityByName.get(c.city)!.id,
                isDefault: true,
              },
            },
          },
        },
      },
      include: { customer: { include: { addresses: true } } },
    });
    customers.push({ user, customer: user.customer!, city: c.city });
  }
  console.log(`  ${customerSeed[0].email} / ${PASSWORD} (and 7 more — see README)`);

  // ── Providers ───────────────────────────────────────────────────────
  console.log("Seeding providers…");
  const providerSeed = [
    {
      name: "Ravi Kumar",
      email: "ravi.electrician@example.com",
      phone: "9820000001",
      city: "Delhi NCR",
      businessName: "Ravi Electricals",
      bio: "10+ years fixing home electrical issues across West Delhi. Same-day emergency visits.",
      experienceYears: 11,
      languages: ["Hindi", "English"],
      qualifications: ["ITI Electrician"],
      service: "Electrician Visit",
      kyc: "VERIFIED",
      attributes: { serviceType: ["Fan installation", "Wiring", "Switch repair", "Emergency repair"] },
    },
    {
      name: "Suresh Yadav",
      email: "suresh.plumber@example.com",
      phone: "9820000002",
      city: "Delhi NCR",
      businessName: null,
      bio: "Reliable plumbing services — leak repair, fittings, and bathroom installation.",
      experienceYears: 8,
      languages: ["Hindi"],
      qualifications: [],
      service: "Plumbing Visit",
      kyc: "VERIFIED",
      attributes: {},
    },
    {
      name: "Meena Pillai",
      email: "meena.tutor@example.com",
      phone: "9820000003",
      city: "Bangalore",
      businessName: "Meena's Learning Studio",
      bio: "CBSE Mathematics & Science tutor for classes 6-12. 6 years teaching experience.",
      experienceYears: 6,
      languages: ["English", "Hindi", "Kannada"],
      qualifications: ["M.Sc Mathematics", "B.Ed"],
      service: "Home Tuition",
      kyc: "VERIFIED",
      attributes: { class: ["9", "10", "11", "12"], board: ["CBSE", "ICSE"], subject: ["Mathematics", "Physics"], mode: ["Online", "Offline"] },
    },
    {
      name: "Farhan Sheikh",
      email: "farhan.newspaper@example.com",
      phone: "9820000004",
      city: "Mumbai",
      businessName: "Sheikh News Agency",
      bio: "Daily newspaper and magazine delivery across Andheri West, on time every day.",
      experienceYears: 15,
      languages: ["Hindi", "Marathi", "English"],
      qualifications: [],
      service: "Newspaper Delivery",
      kyc: "VERIFIED",
      attributes: { frequency: ["Daily", "Monday-Saturday"] },
    },
    {
      name: "Lakshmi Narayanan",
      email: "lakshmi.cleaning@example.com",
      phone: "9820000005",
      city: "Chennai",
      businessName: "Sparkle Home Services",
      bio: "Professional deep cleaning team — kitchen, bathroom, and full home.",
      experienceYears: 5,
      languages: ["Tamil", "English"],
      qualifications: [],
      service: "Home Deep Cleaning",
      kyc: "VERIFIED",
      attributes: {},
    },
    {
      name: "Deepak Chawla",
      email: "deepak.ac@example.com",
      phone: "9820000006",
      city: "Delhi NCR",
      businessName: "CoolFix AC Services",
      bio: "Certified AC technician — repair, service, gas refill, and installation.",
      experienceYears: 9,
      languages: ["Hindi", "English"],
      qualifications: ["AC Repair Certification"],
      service: "AC Repair & Service",
      kyc: "UNDER_REVIEW",
      attributes: { issueType: ["No cooling", "Noise", "Gas refill", "Installation"] },
    },
    {
      name: "Pooja Desai",
      email: "pooja.fitness@example.com",
      phone: "9820000007",
      city: "Pune",
      businessName: null,
      bio: "Certified personal trainer specialising in weight loss and strength training.",
      experienceYears: 4,
      languages: ["Marathi", "English", "Hindi"],
      qualifications: ["ACE Certified Personal Trainer"],
      service: "Personal Fitness Trainer",
      kyc: "VERIFIED",
      attributes: {},
    },
    {
      name: "Ramesh Gowda",
      email: "ramesh.cook@example.com",
      phone: "9820000008",
      city: "Bangalore",
      businessName: null,
      bio: "Home-style South Indian and North Indian cooking, available full-time or part-time.",
      experienceYears: 12,
      languages: ["Kannada", "Hindi", "English"],
      qualifications: [],
      service: "Cook",
      kyc: "PENDING",
      attributes: {},
    },
    {
      name: "Imran Ali",
      email: "imran.driver@example.com",
      phone: "9820000009",
      city: "Hyderabad",
      businessName: null,
      bio: "Experienced full-time driver, familiar with the city, clean driving record.",
      experienceYears: 10,
      languages: ["Telugu", "Hindi", "Urdu"],
      qualifications: ["Commercial Driving License"],
      service: "Driver",
      kyc: "VERIFIED",
      attributes: {},
    },
    {
      name: "Nisha Kulkarni",
      email: "nisha.salon@example.com",
      phone: "9820000010",
      city: "Pune",
      businessName: "GlowUp at Home",
      bio: "Salon-at-home specialist — haircuts, facials, waxing, and bridal packages.",
      experienceYears: 7,
      languages: ["Marathi", "Hindi", "English"],
      qualifications: ["VLCC Certified"],
      service: "Salon at Home",
      kyc: "VERIFIED",
      attributes: {},
    },
    {
      name: "Karan Malhotra",
      email: "karan.laptop@example.com",
      phone: "9820000011",
      city: "Delhi NCR",
      businessName: "QuickFix IT",
      bio: "Laptop and desktop repair, virus removal, data recovery, hardware upgrades.",
      experienceYears: 6,
      languages: ["Hindi", "English"],
      qualifications: ["CompTIA A+"],
      service: "Computer / Laptop Repair",
      kyc: "NOT_SUBMITTED",
      attributes: {},
    },
    {
      name: "Divya Menon",
      email: "divya.pest@example.com",
      phone: "9820000012",
      city: "Chennai",
      businessName: "SafeHome Pest Control",
      bio: "Eco-friendly pest control for termites, cockroaches, and rodents.",
      experienceYears: 5,
      languages: ["Tamil", "English"],
      qualifications: [],
      service: "Pest Control",
      kyc: "VERIFIED",
      attributes: {},
    },
  ];

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const providers: any[] = [];
  for (const p of providerSeed) {
    const svc = services[p.service];
    const user = await prisma.user.create({
      data: {
        email: p.email,
        phone: p.phone,
        name: p.name,
        passwordHash,
        role: "PROVIDER",
        provider: {
          create: {
            businessName: p.businessName ?? undefined,
            bio: p.bio,
            experienceYears: p.experienceYears,
            languages: p.languages,
            qualifications: p.qualifications,
            cityId: cityByName.get(p.city)!.id,
            kycStatus: p.kyc as never,
            ratingAvg: 0,
            ratingCount: 0,
            completedJobs: 0,
            providerServices: {
              create: {
                serviceId: svc.id,
                price: svc.basePrice ?? 500,
                priceType: svc.priceType as never,
                attributes: p.attributes as never,
              },
            },
            serviceAreas: {
              create: { cityId: cityByName.get(p.city)!.id, radiusKm: 12 },
            },
            availability: {
              create: [1, 2, 3, 4, 5, 6].map((day) => ({ dayOfWeek: day, startTime: "09:00", endTime: "19:00" })),
            },
          },
        },
      },
      include: { provider: { include: { providerServices: true } } },
    });
    providers.push({ user, provider: user.provider!, city: p.city, serviceName: p.service });

    if (p.kyc !== "NOT_SUBMITTED") {
      await prisma.kYC.create({
        data: {
          providerId: user.provider!.id,
          status: p.kyc as never,
          legalName: p.name,
          idType: "AADHAAR",
          idNumberEnc: encryptField("999988887777"),
          idNumberLast4: lastFour("999988887777"),
          reviewedAt: p.kyc === "VERIFIED" ? new Date() : undefined,
          reviewedByAdminId: p.kyc === "VERIFIED" ? (await prisma.admin.findFirstOrThrow()).id : undefined,
        },
      });
      await prisma.provider.update({
        where: { id: user.provider!.id },
        data: {
          bankAccountName: p.name,
          bankAccountNumberEnc: encryptField("1234567890123456"),
          bankIfsc: "HDFC0001234",
        },
      });
    }
  }
  console.log(`  ravi.electrician@example.com / ${PASSWORD} (and more — see README)`);

  // ── Bookings, payments, reviews ────────────────────────────────────
  console.log("Seeding bookings, payments & reviews…");

  function pick<T>(arr: T[]): T {
    return arr[Math.floor(Math.random() * arr.length)];
  }
  function daysFromNow(n: number) {
    const d = new Date();
    d.setDate(d.getDate() + n);
    d.setHours(10 + Math.floor(Math.random() * 8), 0, 0, 0);
    return d;
  }

  let bookingCounter = 1;
  async function makeBooking(opts: {
    customerIdx: number;
    providerIdx: number;
    status: "COMPLETED" | "ACCEPTED" | "REQUESTED" | "IN_PROGRESS" | "CANCELLED" | "PENDING_CONFIRMATION";
    daysOffset: number;
    withReview?: boolean;
  }) {
    const customer = customers[opts.customerIdx];
    const providerEntry = providers[opts.providerIdx];
    const svc = services[providerEntry.serviceName];
    const providerService = providerEntry.provider.providerServices[0];
    const address = customer.customer.addresses[0];
    const price = svc.basePrice ?? 800;

    const bookingNumber = `OMW-DEMO-${String(bookingCounter++).padStart(4, "0")}`;
    const scheduledAt = daysFromNow(opts.daysOffset);

    const booking = await prisma.booking.create({
      data: {
        bookingNumber,
        customerId: customer.customer.id,
        providerId: providerEntry.provider.id,
        serviceId: svc.id,
        addressId: address.id,
        status: opts.status,
        scheduledAt,
        priceQuoted: svc.priceType === "QUOTE" ? null : price,
        priceFinal: opts.status === "COMPLETED" ? price : svc.priceType === "QUOTE" ? null : price,
        commissionPct: 15,
        acceptedAt: ["ACCEPTED", "IN_PROGRESS", "COMPLETED"].includes(opts.status) ? new Date() : undefined,
        completedAt: opts.status === "COMPLETED" ? scheduledAt : undefined,
        cancelledAt: opts.status === "CANCELLED" ? new Date() : undefined,
        cancellationReason: opts.status === "CANCELLED" ? "Schedule conflict" : undefined,
      },
    });

    if (opts.status === "COMPLETED" || svc.priceType !== "QUOTE") {
      const payment = await prisma.payment.create({
        data: {
          bookingId: booking.id,
          customerId: customer.customer.id,
          amount: price,
          status: opts.status === "COMPLETED" ? "SUCCESS" : "PENDING",
          method: "UPI",
          gateway: "MOCK",
          paidAt: opts.status === "COMPLETED" ? scheduledAt : undefined,
        },
      });

      if (opts.status === "COMPLETED") {
        const commissionAmount = Math.round(price * 0.15 * 100) / 100;
        await prisma.invoice.create({
          data: {
            invoiceNumber: `INV-DEMO-${bookingCounter}`,
            bookingId: booking.id,
            paymentId: payment.id,
            subtotal: price,
            commissionAmount,
            total: price,
          },
        });
        await prisma.transaction.create({
          data: {
            type: "COMMISSION",
            direction: "CREDIT",
            amount: commissionAmount,
            bookingId: booking.id,
            paymentId: payment.id,
            description: `Platform commission on ${bookingNumber}`,
          },
        });
        await prisma.provider.update({ where: { id: providerEntry.provider.id }, data: { completedJobs: { increment: 1 } } });
      }
    }

    if (opts.withReview && opts.status === "COMPLETED") {
      const rating = pick([4, 4, 5, 5, 5]);
      await prisma.review.create({
        data: {
          bookingId: booking.id,
          customerId: customer.customer.id,
          providerId: providerEntry.provider.id,
          ratingOverall: rating,
          ratingQuality: rating,
          ratingPunctuality: pick([4, 5]),
          ratingBehaviour: 5,
          ratingValue: pick([4, 5]),
          comment: pick([
            "Great service, on time and professional.",
            "Very satisfied, will book again.",
            "Good work, fair pricing.",
            "Explained the issue clearly and fixed it quickly.",
          ]),
        },
      });
    }

    return booking;
  }

  // Give each provider 2-4 completed bookings with reviews, plus a mix of upcoming ones.
  for (let pIdx = 0; pIdx < providers.length; pIdx++) {
    const numCompleted = 2 + (pIdx % 3);
    for (let i = 0; i < numCompleted; i++) {
      await makeBooking({
        customerIdx: (pIdx + i) % customers.length,
        providerIdx: pIdx,
        status: "COMPLETED",
        daysOffset: -(3 + i * 4),
        withReview: true,
      });
    }
    await makeBooking({ customerIdx: (pIdx + 1) % customers.length, providerIdx: pIdx, status: "ACCEPTED", daysOffset: 2 });
    if (pIdx % 2 === 0) {
      await makeBooking({ customerIdx: (pIdx + 2) % customers.length, providerIdx: pIdx, status: "REQUESTED", daysOffset: 4 });
    }
  }
  await makeBooking({ customerIdx: 0, providerIdx: 5, status: "CANCELLED", daysOffset: 1 });
  await makeBooking({ customerIdx: 1, providerIdx: 6, status: "IN_PROGRESS", daysOffset: 0 });

  // Recompute provider rating aggregates from seeded reviews.
  for (const p of providers) {
    const agg = await prisma.review.aggregate({ where: { providerId: p.provider.id }, _avg: { ratingOverall: true }, _count: true });
    if (agg._count > 0) {
      await prisma.provider.update({
        where: { id: p.provider.id },
        data: { ratingAvg: agg._avg.ratingOverall ?? 0, ratingCount: agg._count },
      });
    }
  }

  // ── Recurring services / subscriptions ─────────────────────────────
  console.log("Seeding recurring services…");
  const tutor = providers.find((p) => p.serviceName === "Home Tuition")!;
  const newspaperVendor = providers.find((p) => p.serviceName === "Newspaper Delivery")!;
  const cleaner = providers.find((p) => p.serviceName === "Home Deep Cleaning")!;

  async function makeSubscription(
    providerEntry: (typeof providers)[number],
    customerIdx: number,
    frequency: "WEEKLY" | "DAILY" | "ALTERNATE_DAYS",
    daysOfWeek: number[],
    pricePerCycle: number,
    billingCycle: "MONTHLY" | "PER_VISIT" | "WEEKLY"
  ) {
    const customer = customers[customerIdx];
    const svc = services[providerEntry.serviceName];
    const recurring = await prisma.recurringBooking.create({
      data: {
        customerId: customer.customer.id,
        providerId: providerEntry.provider.id,
        serviceId: svc.id,
        addressId: customer.customer.addresses[0].id,
        frequency,
        daysOfWeek,
        timeOfDay: "17:00",
        startDate: daysFromNow(-30),
      },
    });
    await prisma.subscription.create({
      data: {
        recurringBookingId: recurring.id,
        customerId: customer.customer.id,
        providerId: providerEntry.provider.id,
        billingCycle,
        pricePerCycle,
        status: "ACTIVE",
        nextBillingDate: daysFromNow(15),
      },
    });
  }

  await makeSubscription(tutor, 2, "WEEKLY", [1, 3, 5], 4500, "MONTHLY");
  await makeSubscription(newspaperVendor, 1, "DAILY", [0, 1, 2, 3, 4, 5, 6], 350, "MONTHLY");
  await makeSubscription(cleaner, 5, "WEEKLY", [6], 1200, "PER_VISIT");

  // ── Support ticket & dispute example ───────────────────────────────
  console.log("Seeding support ticket & dispute…");
  await prisma.supportTicket.create({
    data: {
      ticketNumber: "TKT-DEMO-0001",
      customerId: customers[3].customer.id,
      category: "Payment issue",
      subject: "Double charged for AC service",
      description: "I was charged twice for the same booking, please refund the duplicate charge.",
      status: "OPEN",
    },
  });

  const disputeBooking = await makeBooking({ customerIdx: 4, providerIdx: 5, status: "COMPLETED", daysOffset: -10 });
  await prisma.dispute.create({
    data: {
      bookingId: disputeBooking.id,
      raisedByCustomerId: customers[4].customer.id,
      againstProviderId: providers[5].provider.id,
      reason: "Service quality",
      description: "AC was not cooling properly even after the service visit.",
      status: "OPEN",
    },
  });

  console.log("\nSeed complete.");
  console.log(`Admin:     admin@onmyway.in / ${PASSWORD}`);
  console.log(`Customer:  priya@example.com / ${PASSWORD}`);
  console.log(`Provider:  ravi.electrician@example.com / ${PASSWORD}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
