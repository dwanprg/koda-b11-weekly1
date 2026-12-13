import fs from "fs/promises";
import path from "path";
import { restoApp, weatherApiConfig } from "../config/appConfig.js";
import formatRupiah from "../utils/formatter.js";

let cart = [];
let historyTrans = [];

// Fetch API Cuaca & Rekomendasi Menu
export async function getWeatherRecom() {
  try {
    const response = await fetch(weatherApiConfig.url);
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    const data = await response.json();
    const temp = data.current.temperature_2m;
    const code = data.current.weather_code;

    const isRainy = code >= 51 && code <= 99;
    let condition = "Cerah / Berawan";
    let recom =
      "Cobain Tenderloin Double + Milkshake Special atau Lychee Squash Float.";

    if (isRainy || temp < 25) {
      condition = isRainy ? "Hujan / Gerimis" : "Sejuk / Dingin";
      recom =
        "Lagi dingin/hujan, pesan Chicken Double (Brown Sauce) + Hot Honey Lime / Cappucino.";
    } else if (temp >= 30) {
      condition = "Panas Terik";
      recom =
        "Lagi panas, pesan Puas Banget Chicken + Ice Lemon Tea / Ice Cream.";
    }

    return `INFO CUACA BOGOR  : ${temp}°C (${condition})\nREKOMENDASI MENU  : ${recom}`;
  } catch {
    return "REKOMENDASI MENU  : Cobain Steak Waroeng (Chicken, Sirloin, Udang) + Lychee Tea!";
  }
}

// Manajemen Keranjang dengan Error Handling
export function getCart() {
  return cart;
}

export function addToCart(category, name, price, amount) {
  if (typeof amount !== "number" || isNaN(amount) || amount <= 0) {
    throw new Error("Jumlah porsi harus berupa angka dan lebih dari 0!");
  }

  const existingItem = cart.find((item) => item.name === name);
  if (existingItem) {
    existingItem.amount += amount;
  } else {
    cart.push({ category, name, price, amount });
  }
}

export function removeFromCart(index) {
  if (isNaN(index) || index < 0 || index >= cart.length) {
    throw new Error("Nomor item keranjang tidak valid!");
  }
  return cart.splice(index, 1)[0];
}

export function clearCart() {
  cart = [];
}

export function getCartSummary() {
  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.amount,
    0,
  );
  const tax = restoApp.calculateTax(subtotal);
  const grandTotal = subtotal + tax;
  return { subtotal, tax, grandTotal };
}

// Checkout, Simpan Struk via Internal Package (fs), & Antrian Dapur
export function getHistory() {
  return historyTrans;
}

export async function processCheckout(trxData, callback) {
  historyTrans.push(trxData);
  clearCart();

  // Menggunakan internal package 'fs' & 'path' untuk membuat folder & file struk .txt
  const receiptDir = path.resolve("receipts");
  await fs.mkdir(receiptDir, { recursive: true });

  const itemLines = trxData.items
    .map(
      (i) => `- ${i.amount}x ${i.name} : ${formatRupiah(i.price * i.amount)}`,
    )
    .join("\n");

  const receiptContent = `=======================================
${restoApp.name.toUpperCase()}
=======================================
Kode Struk : ${trxData.code}
Waktu      : ${trxData.time}
Pemesan    : ${trxData.customer}
---------------------------------------
${itemLines}
---------------------------------------
Subtotal   : ${formatRupiah(trxData.subtotal)}
Pajak 10%  : ${formatRupiah(trxData.tax)}
Total      : ${formatRupiah(trxData.total)}
Bayar      : ${formatRupiah(trxData.pay)}
Kembalian  : ${formatRupiah(trxData.change)}
=======================================`;

  const filePath = path.join(receiptDir, `${trxData.code}.txt`);
  await fs.writeFile(filePath, receiptContent, "utf-8");

  if (typeof callback === "function") {
    callback(trxData, filePath);
  }
}

export function printReceipt(trx, filePath) {
  console.log("\nTRANSAKSI BERHASIL! STRUK PEMBAYARAN:");
  console.log(`Kode Struk : ${trx.code}`);
  console.log(`Waktu      : ${trx.time}`);
  console.log(`Pemesan    : ${trx.customer}`);
  console.log(`Total      : ${formatRupiah(trx.total)}`);
  console.log(`Bayar      : ${formatRupiah(trx.pay)}`);
  console.log(`Kembalian  : ${formatRupiah(trx.change)}`);
  console.log(`File Struk : Tersimpan di ${filePath}`);
}

export function sendQueue(code) {
  return new Promise((resolve, reject) => {
    if (!code) {
      reject(new Error("Kode transaksi tidak valid!"));
      return;
    }
    setTimeout(() => {
      resolve(`\nPesanan ${code} sudah masuk antrian masak!`);
    }, 1000);
  });
}
