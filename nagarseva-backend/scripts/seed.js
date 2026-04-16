/* eslint-disable no-console */
const path = require("path");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

dotenv.config({ path: path.join(__dirname, "..", ".env") });

const User = require("../models/User");
const Issue = require("../models/Issue");
const Comment = require("../models/Comment");
const Mla = require("../models/Mla");

const toSlug = (value = "") =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const mlaSeed = [
  {
    name: "Adarsh Shastri",
    party: "AAP",
    city: "Delhi",
    area: "Dwarka Sector 10",
    contactPhone: "+91-98100-10101",
    contactEmail: "mla.dwarka10@assembly.delhi.gov.in",
    officeAddress: "MLA Office, Sector 10 Market, Dwarka, Delhi",
  },
  {
    name: "Sunita Rao",
    party: "AAP",
    city: "Delhi",
    area: "Dwarka Sector 6",
    contactPhone: "+91-98100-20202",
    contactEmail: "mla.dwarka6@assembly.delhi.gov.in",
    officeAddress: "Ward Office, Sector 6 Community Complex, Dwarka, Delhi",
  },
  {
    name: "Rajeev Malhotra",
    party: "BJP",
    city: "Delhi",
    area: "Janakpuri",
    contactPhone: "+91-98100-30303",
    contactEmail: "mla.janakpuri@assembly.delhi.gov.in",
    officeAddress: "Constituency Office, Janakpuri District Center, Delhi",
  },
  {
    name: "Farhan Siddiqui",
    party: "AAP",
    city: "Delhi",
    area: "Uttam Nagar",
    contactPhone: "+91-98100-40404",
    contactEmail: "mla.uttamnagar@assembly.delhi.gov.in",
    officeAddress: "Public Grievance Camp Office, Uttam Nagar West, Delhi",
  },
  {
    name: "Meera Tandon",
    party: "BJP",
    city: "Delhi",
    area: "Palam",
    contactPhone: "+91-98100-50505",
    contactEmail: "mla.palam@assembly.delhi.gov.in",
    officeAddress: "MLA Camp Office, Palam Colony Main Road, Delhi",
  },
  {
    name: "Vikrant Bedi",
    party: "AAP",
    city: "Delhi",
    area: "Dwarka Sector 12",
    contactPhone: "+91-98100-60606",
    contactEmail: "mla.dwarka12@assembly.delhi.gov.in",
    officeAddress: "Citizen Service Kendra, Sector 12, Dwarka, Delhi",
  },
  {
    name: "Kavya Narain",
    party: "AAP",
    city: "Delhi",
    area: "Dwarka Sector 4",
    contactPhone: "+91-98100-70707",
    contactEmail: "mla.dwarka4@assembly.delhi.gov.in",
    officeAddress: "Local Representative Office, Sector 4 Pocket C, Dwarka",
  },
  {
    name: "Gaurav Menon",
    party: "AAP",
    city: "Delhi",
    area: "Dwarka Sector 13",
    contactPhone: "+91-98100-80808",
    contactEmail: "mla.dwarka13@assembly.delhi.gov.in",
    officeAddress: "Constituency Kendra, Sector 13 Central Lane, Dwarka",
  },
];

const seedUsers = [
  {
    name: "Aditi Sharma",
    email: "aditi.sharma@nagarseva.local",
    password: "Password@123",
    city: "Delhi",
    area: "Dwarka Sector 10",
    points: 210,
    trustScore: 68,
    role: "citizen",
  },
  {
    name: "Rohan Verma",
    email: "rohan.verma@nagarseva.local",
    password: "Password@123",
    city: "Delhi",
    area: "Dwarka Sector 6",
    points: 320,
    trustScore: 72,
    role: "citizen",
  },
  {
    name: "Neha Kapoor",
    email: "neha.kapoor@nagarseva.local",
    password: "Password@123",
    city: "Delhi",
    area: "Janakpuri",
    points: 185,
    trustScore: 63,
    role: "citizen",
  },
  {
    name: "Imran Khan",
    email: "imran.khan@nagarseva.local",
    password: "Password@123",
    city: "Delhi",
    area: "Uttam Nagar",
    points: 145,
    trustScore: 58,
    role: "citizen",
  },
  {
    name: "Priya Nair",
    email: "priya.nair@nagarseva.local",
    password: "Password@123",
    city: "Delhi",
    area: "Palam",
    points: 98,
    trustScore: 55,
    role: "citizen",
  },
  {
    name: "Admin Meera",
    email: "admin.meera@nagarseva.local",
    password: "Admin@123",
    city: "Delhi",
    area: "Dwarka Sector 12",
    points: 0,
    trustScore: 80,
    role: "admin",
  },
];

const issueTemplates = [
  {
    title: "Deep pothole near Dwarka Sector 10 metro gate",
    description:
      "Large pothole causing two-wheelers to skid near the main metro gate. Needs urgent filling.",
    category: "pothole",
    urgency: "urgent",
    area: "Dwarka Sector 10",
    city: "Delhi",
    location: { lat: 28.5681, lng: 77.0636 },
    status: "inprogress",
    adminNote: "Road maintenance team assigned for patchwork this week.",
  },
  {
    title: "Streetlights not working on service lane",
    description:
      "3 consecutive streetlights are off near Sector 6 market road. Area becomes unsafe after 8 PM.",
    category: "streetlight",
    urgency: "normal",
    area: "Dwarka Sector 6",
    city: "Delhi",
    location: { lat: 28.5912, lng: 77.0461 },
    status: "reported",
    adminNote: "",
  },
  {
    title: "Garbage overflow near Janakpuri District Center",
    description:
      "Municipal bin has not been cleared for 3 days, waste spreading to footpath and attracting stray animals.",
    category: "garbage",
    urgency: "urgent",
    area: "Janakpuri",
    city: "Delhi",
    location: { lat: 28.6295, lng: 77.0907 },
    status: "fixed",
    adminNote: "Sanitation team cleared the site and increased pickup frequency.",
  },
  {
    title: "Water leakage from broken pipeline",
    description:
      "Continuous water leakage from underground pipe near Sector 12 traffic signal, creating slippery road patch.",
    category: "water",
    urgency: "normal",
    area: "Dwarka Sector 12",
    city: "Delhi",
    location: { lat: 28.5882, lng: 77.0334 },
    status: "inprogress",
    adminNote: "DJB has been informed and repair ticket raised.",
  },
  {
    title: "Fallen tree branch blocking lane",
    description:
      "Large branch has fallen after rainfall and blocks one side of road near Palam colony entrance.",
    category: "tree",
    urgency: "urgent",
    area: "Palam",
    city: "Delhi",
    location: { lat: 28.5931, lng: 77.0889 },
    status: "reported",
    adminNote: "",
  },
  {
    title: "Damaged road surface near Uttam Nagar crossing",
    description:
      "Road surface is broken with multiple cracks, slowing traffic and causing jams during office hours.",
    category: "road",
    urgency: "normal",
    area: "Uttam Nagar",
    city: "Delhi",
    location: { lat: 28.6215, lng: 77.0587 },
    status: "rejected",
    adminNote: "Duplicate issue merged with existing ticket #UTN-32.",
  },
  {
    title: "No water supply since morning in Sector 4",
    description:
      "Households in block C have no water supply since 7 AM. Need immediate tanker support.",
    category: "nowater",
    urgency: "urgent",
    area: "Dwarka Sector 4",
    city: "Delhi",
    location: { lat: 28.6035, lng: 77.0419 },
    status: "reported",
    adminNote: "",
  },
  {
    title: "Open manhole cover near school bus stop",
    description:
      "Manhole cover missing near bus stop close to school. Serious safety hazard for children.",
    category: "other",
    urgency: "urgent",
    area: "Dwarka Sector 13",
    city: "Delhi",
    location: { lat: 28.5753, lng: 77.0518 },
    status: "inprogress",
    adminNote: "Temporary barricade installed; replacement cover ordered.",
  },
];

const commentTemplates = [
  "I pass through this area daily, issue is genuine.",
  "Please prioritize this, many residents are affected.",
  "Thanks for reporting. We have also raised this with RWA.",
  "Condition got worse after last rain.",
  "Work started today morning, saw municipal workers.",
  "Issue still unresolved as of yesterday evening.",
];

function randomFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

async function connect() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is required in backend .env");
  }
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB");
}

async function createUsers() {
  const created = [];
  for (const userData of seedUsers) {
    const existing = await User.findOne({ email: userData.email });
    if (existing) {
      created.push(existing);
      continue;
    }

    const password = await bcrypt.hash(userData.password, 10);
    const user = await User.create({ ...userData, password });
    created.push(user);
  }
  return created;
}

async function createMlas() {
  const records = [];
  for (const row of mlaSeed) {
    const payload = {
      ...row,
      areaSlug: toSlug(row.area),
    };
    const existing = await Mla.findOne({
      city: payload.city,
      areaSlug: payload.areaSlug,
    });
    if (existing) {
      records.push(existing);
      continue;
    }
    const created = await Mla.create(payload);
    records.push(created);
  }
  return records;
}

async function createIssues(users, adminUser, mlas) {
  const citizens = users.filter((u) => u.role === "citizen");
  const createdIssues = [];

  for (let i = 0; i < issueTemplates.length; i += 1) {
    const template = issueTemplates[i];
    const reporter = citizens[i % citizens.length];

    const issue = await Issue.create({
      title: template.title,
      description: template.description,
      category: template.category,
      urgency: template.urgency,
      photo: `seed-${template.category}-${i + 1}.jpg`,
      area: template.area,
      city: template.city,
      location: template.location,
      status: template.status,
      reportedBy: reporter._id,
      adminNote: template.adminNote,
    });

    const matchedMla = mlas.find(
      (mla) =>
        mla.city.toLowerCase() === template.city.toLowerCase() &&
        mla.areaSlug === toSlug(template.area),
    );
    if (matchedMla) {
      issue.assignedMla = matchedMla._id;
      issue.assignmentSource = "auto_area_mapping";
    }

    const voters = citizens
      .filter((u) => u._id.toString() !== reporter._id.toString())
      .slice(0, 2 + (i % 2));
    issue.upvotes = voters.map((u) => u._id);

    if (template.status === "rejected") {
      const flaggers = citizens
        .filter((u) => u._id.toString() !== reporter._id.toString())
        .slice(0, 3);
      issue.flags = flaggers.map((u) => u._id);
      issue.flagPenaltyApplied = true;
    }

    issue.statusHistory = [
      {
        status: "reported",
        changedBy: reporter._id,
        note: "Issue created from mobile app",
        at: new Date(Date.now() - (14 - i) * 24 * 60 * 60 * 1000),
      },
    ];

    if (template.status === "inprogress" || template.status === "fixed") {
      issue.statusHistory.push({
        status: "inprogress",
        changedBy: adminUser._id,
        note: "Assigned to civic operations team",
        at: new Date(Date.now() - (8 - i) * 24 * 60 * 60 * 1000),
      });
    }

    if (template.status === "fixed") {
      issue.statusHistory.push({
        status: "fixed",
        changedBy: adminUser._id,
        note: "Issue resolved and verified",
        at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      });
    }

    if (template.status === "rejected") {
      issue.statusHistory.push({
        status: "rejected",
        changedBy: adminUser._id,
        note: template.adminNote || "Marked rejected by admin",
        at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      });
    }

    await issue.save();
    createdIssues.push(issue);
  }

  return createdIssues;
}

async function createComments(issues, users) {
  const citizens = users.filter((u) => u.role === "citizen");
  const comments = [];
  for (const issue of issues) {
    if (issue.status === "rejected") continue;
    const count = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < count; i += 1) {
      const user = citizens[(i + comments.length) % citizens.length];
      comments.push({
        issue: issue._id,
        user: user._id,
        text: randomFrom(commentTemplates),
      });
    }
  }
  if (comments.length) {
    await Comment.insertMany(comments);
  }
}

async function recalcPoints(users, issues) {
  const pointsByUser = new Map();
  users.forEach((u) => pointsByUser.set(u._id.toString(), 0));

  issues.forEach((issue) => {
    const reporterId = issue.reportedBy.toString();
    pointsByUser.set(reporterId, (pointsByUser.get(reporterId) || 0) + 10);
    pointsByUser.set(reporterId, (pointsByUser.get(reporterId) || 0) + issue.upvotes.length * 2);
    if (issue.status === "fixed") {
      pointsByUser.set(reporterId, (pointsByUser.get(reporterId) || 0) + 50);
    }
    if (issue.flagPenaltyApplied) {
      pointsByUser.set(reporterId, (pointsByUser.get(reporterId) || 0) - 30);
    }
  });

  for (const user of users) {
    if (user.role === "admin") {
      await User.findByIdAndUpdate(user._id, { points: 0 });
      continue;
    }
    await User.findByIdAndUpdate(user._id, {
      points: pointsByUser.get(user._id.toString()) || 0,
    });
  }
}

async function run() {
  const fresh = process.argv.includes("--fresh");
  await connect();

  if (fresh) {
    console.log("Fresh mode enabled: clearing users/issues/comments...");
    await Promise.all([
      Comment.deleteMany({}),
      Issue.deleteMany({}),
      Mla.deleteMany({}),
      User.deleteMany({}),
    ]);
  }

  const users = await createUsers();
  const mlas = await createMlas();
  const adminUser = users.find((u) => u.role === "admin");
  if (!adminUser) {
    throw new Error("Admin user was not created");
  }

  if (!fresh) {
    const existingSeedIssue = await Issue.findOne({ title: issueTemplates[0].title });
    if (existingSeedIssue) {
      console.log(
        "Seed issues already exist. Use `pnpm seed:fresh` to reset and reseed.",
      );
      await mongoose.connection.close();
      process.exit(0);
    }
  }

  const issues = await createIssues(users, adminUser, mlas);
  await createComments(issues, users);
  await recalcPoints(users, issues);

  console.log(
    `Seed complete: ${users.length} users, ${mlas.length} MLAs, ${issues.length} issues, comments generated.`,
  );
  console.log("Admin login:");
  console.log("  email: admin.meera@nagarseva.local");
  console.log("  password: Admin@123");

  await mongoose.connection.close();
  process.exit(0);
}

run().catch(async (error) => {
  console.error("Seed failed:", error.message);
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
  process.exit(1);
});
