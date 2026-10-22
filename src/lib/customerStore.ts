import crypto from "crypto";
import fs from "fs";
import path from "path";

export const CUSTOMER_COOKIE = "customer_session";
const ADMIN_DIR = path.join(process.cwd(), "admin-data");
const CUSTOMERS_FILE = path.join(ADMIN_DIR, "customers.json");
const ORDERS_FILE = path.join(ADMIN_DIR, "orders.json");

export type Customer = {
  phone: string;
  fullName: string;
  address: string;
  province?: string;
  city?: string;
  postalCode?: string;
  email?: string;
  passwordHash: string;
  createdAt: string;
};

export type OrderItem = {
  slug: string;
  name: string;
  price: number;
  qty: number;
};

export type Order = {
  id: string;
  invoiceNo: string;
  customerPhone: string;
  customerName: string;
  address: string;
  province?: string;
  city?: string;
  postalCode?: string;
  email?: string;
  items: OrderItem[];
  total: number;
  shipping: number;
  grandTotal: number;
  status: "pending" | "paid" | "confirmed" | "shipped" | "delivered" | "failed";
  payMethod?: "gateway" | "cod" | "card";
  paymentAuthority?: string;
  paymentRefId?: string;
  paymentCardPan?: string;
  paidAt?: string;
  createdAt: string;
};

export function hashPassword(p: string) {
  return crypto.createHash("sha256").update(p, "utf8").digest("hex");
}

export function ensureFiles() {
  if (!fs.existsSync(CUSTOMERS_FILE)) fs.writeFileSync(CUSTOMERS_FILE, "[]", "utf8");
  if (!fs.existsSync(ORDERS_FILE)) fs.writeFileSync(ORDERS_FILE, "[]", "utf8");
}

export function readCustomers(): Customer[] {
  ensureFiles();
  return JSON.parse(fs.readFileSync(CUSTOMERS_FILE, "utf8")) as Customer[];
}

export function writeCustomers(list: Customer[]) {
  fs.writeFileSync(CUSTOMERS_FILE, JSON.stringify(list, null, 2), "utf8");
}

export function readOrders(): Order[] {
  ensureFiles();
  return JSON.parse(fs.readFileSync(ORDERS_FILE, "utf8")) as Order[];
}

export function writeOrders(list: Order[]) {
  fs.writeFileSync(ORDERS_FILE, JSON.stringify(list, null, 2), "utf8");
}

export function findCustomer(phone: string) {
  return readCustomers().find((c) => c.phone === phone);
}

export function updateOrder(id: string, patch: Partial<Order>) {
  const list = readOrders();
  const idx = list.findIndex((o) => o.id === id);
  if (idx === -1) return null;
  list[idx] = { ...list[idx], ...patch };
  writeOrders(list);
  return list[idx];
}

export function findOrderByAuthority(authority: string) {
  return readOrders().find((o) => o.paymentAuthority === authority);
}

export function makeInvoiceNo() {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const rand = String(Math.floor(Math.random() * 9000) + 1000);
  return `INV-${ymd}-${rand}`;
}

export function makeOrderId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}
