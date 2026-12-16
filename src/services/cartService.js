import fs from "fs/promises";
import path from "path";
import { restoApp, weatherApiConfig } from "../config/appConfig.js";
import formatRupiah from "../utils/formatter.js";

let cart = [];
let historyTrans = [];

// Fetch Weather API & Menu Recommendation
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
    let condition = "Sunny / Cloudy";
    let recom =
      "Try Tenderloin Double + Milkshake Special or Lychee Squash Float.";

    if (isRainy || temp < 25) {
      condition = isRainy ? "Rainy / Drizzle" : "Cool / Cold";
      recom =
        "It's cool/rainy, try Chicken Double (Brown Sauce) + Hot Honey Lime / Cappucino.";
    } else if (temp >= 30) {
      condition = "Hot / Sunny";
      recom =
        "It's hot outside, try Puas Banget Chicken + Ice Lemon Tea / Ice Cream.";
    }

    return `BOGOR WEATHER INFO  : ${temp}°C (${condition})\nMENU RECOMMENDATION : ${recom}`;
  } catch {
    return "MENU RECOMMENDATION : Try Steak Waroeng - Chicken, Sirloin, Udang + Lychee Tea!";
  }
}

// Cart Management with Error Handling
export function getCart() {
  return cart;
}

export function addToCart(category, name, price, amount) {
  if (typeof amount !== "number" || isNaN(amount) || amount <= 0) {
    throw new Error("The number of servings must be a number greater than 0!");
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
    throw new Error("Invalid cart item number!");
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

// Checkout, Save Receipt via Internal Package (fs), & Kitchen Queue
export function getHistory() {
  return historyTrans;
}

export async function processCheckout(trxData, callback) {
  historyTrans.push(trxData);
  clearCart();

  // Use internal 'fs' & 'path' packages to create folder & .txt receipt file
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
Receipt Code : ${trxData.code}
Time         : ${trxData.time}
Customer     : ${trxData.customer}
---------------------------------------
${itemLines}
---------------------------------------
Subtotal     : ${formatRupiah(trxData.subtotal)}
Tax 10%      : ${formatRupiah(trxData.tax)}
Total        : ${formatRupiah(trxData.total)}
Payment      : ${formatRupiah(trxData.pay)}
Change       : ${formatRupiah(trxData.change)}
=======================================`;

  const filePath = path.join(receiptDir, `${trxData.code}.txt`);
  await fs.writeFile(filePath, receiptContent, "utf-8");

  if (typeof callback === "function") {
    callback(trxData, filePath);
  }
}

export function printReceipt(trx, filePath) {
  console.log("\nTRANSACTION SUCCESSFUL! PAYMENT RECEIPT:");
  console.log(`Receipt Code : ${trx.code}`);
  console.log(`Time         : ${trx.time}`);
  console.log(`Customer     : ${trx.customer}`);
  console.log(`Total        : ${formatRupiah(trx.total)}`);
  console.log(`Payment      : ${formatRupiah(trx.pay)}`);
  console.log(`Change       : ${formatRupiah(trx.change)}`);
  console.log(`Receipt File : Saved at ${filePath}`);
}

export function sendQueue(code) {
  return new Promise((resolve, reject) => {
    if (!code) {
      reject(new Error("Invalid transaction code!"));
      return;
    }
    setTimeout(() => {
      resolve(`\nOrder ${code} has entered the cooking queue!`);
    }, 1000);
  });
}
