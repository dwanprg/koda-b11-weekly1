const readline = require("readline/promises");
const { stdin: input, stdout: output } = require("process");

// KONFIGURASI & DATA MENU
const restoApp = {
  name: "Waroeng Steak & Shake Bogor",
  taxRate: 0.1,
  getHeader: function (title) {
    return `\n=======================================================\n   ${title} - ${this.name.toUpperCase()}\n=======================================================`;
  },
  calculateTax: function (subtotal) {
    return subtotal * this.taxRate;
  },
};

// MENU DARI WS KOTA BOGOR
const categoryMenu = [
  {
    category: "Paket Puas Sendiri",
    items: [
      {
        id: 1,
        name: "Puas Chicken (Chicken Double + Lychee Tea)",
        price: 56364,
      },
      {
        id: 2,
        name: "Puas Tenderloin (Tenderloin Double + Lychee Tea)",
        price: 66364,
      },
      {
        id: 3,
        name: "Puas Chicken BBQ (Chicken BBQ + Lychee Tea)",
        price: 54545,
      },
      {
        id: 4,
        name: "Puas Blackpepper (Blackpepper + Lychee Tea)",
        price: 64545,
      },
      {
        id: 5,
        name: "Puas Banget Chicken (Chicken Double + Milkshake)",
        price: 59091,
        option: ["Strawberry", "Vanilla", "Chocolate"],
      },
      {
        id: 6,
        name: "Puas Banget Tenderloin (Tenderloin Double + Milkshake)",
        price: 69091,
        option: ["Strawberry", "Vanilla", "Chocolate"],
      },
      {
        id: 7,
        name: "Puas Banget Chicken BBQ (Chicken BBQ + Milkshake)",
        price: 57273,
        option: ["Strawberry", "Vanilla", "Chocolate"],
      },
      {
        id: 8,
        name: "Puas Banget Blackpepper (Blackpepper + Milkshake)",
        price: 67273,
        option: ["Strawberry", "Vanilla", "Chocolate"],
      },
    ],
  },
  {
    category: "Paket Puas Duo & Puas Berlima",
    items: [
      {
        id: 9,
        name: "Puas Duo 1 (1 Chicken Double + 1 Chicken BBQ + 2 Lychee Tea + 1 Dimsum)",
        price: 128182,
        option: [
          "Dimsum Kulit Tahu",
          "Dimsum Wonton Spesial",
          "Dimsum Pangsit Spesial",
        ],
      },
      {
        id: 10,
        name: "Puas Duo 1 - Upgrade Milkshake (+6.000)",
        price: 134182,
        option: [
          "Dimsum Kulit Tahu",
          "Dimsum Wonton Spesial",
          "Dimsum Pangsit Spesial",
        ],
      },
      {
        id: 11,
        name: "Puas Duo 2 (1 Chicken Double + 1 Tenderloin Double + 2 Lychee Tea + 1 Dimsum)",
        price: 140000,
        option: [
          "Dimsum Kulit Tahu",
          "Dimsum Wonton Spesial",
          "Dimsum Pangsit Spesial",
        ],
      },
      {
        id: 12,
        name: "Puas Duo 2 - Upgrade Milkshake (+6.000)",
        price: 146000,
        option: [
          "Dimsum Kulit Tahu",
          "Dimsum Wonton Spesial",
          "Dimsum Pangsit Spesial",
        ],
      },
      {
        id: 13,
        name: "Puas Duo 3 (1 Chicken BBQ + 1 Blackpepper + 2 Lychee Tea + 1 Dimsum)",
        price: 136364,
        option: [
          "Dimsum Kulit Tahu",
          "Dimsum Wonton Spesial",
          "Dimsum Pangsit Spesial",
        ],
      },
      {
        id: 14,
        name: "Puas Duo 3 - Upgrade Milkshake (+6.000)",
        price: 142364,
        option: [
          "Dimsum Kulit Tahu",
          "Dimsum Wonton Spesial",
          "Dimsum Pangsit Spesial",
        ],
      },
      {
        id: 15,
        name: "Puas Berlima A (5 Chicken Double + 5 Lychee Tea + 2 Dimsum + 1 Fries)",
        price: 332727,
        option: [
          "Dimsum Kulit Tahu",
          "Dimsum Wonton Spesial",
          "Dimsum Pangsit Spesial",
        ],
      },
      {
        id: 16,
        name: "Puas Berlima B (3 Chicken Double + 2 Tenderloin Double + 5 Lychee Tea + 2 Dimsum + 1 Fries)",
        price: 352727,
        option: [
          "Dimsum Kulit Tahu",
          "Dimsum Wonton Spesial",
          "Dimsum Pangsit Spesial",
        ],
      },
      {
        id: 17,
        name: "Puas Berlima C (3 Chicken BBQ + 2 Blackpepper + 5 Lychee Tea + 2 Dimsum + 1 Fries)",
        price: 343636,
        option: [
          "Dimsum Kulit Tahu",
          "Dimsum Wonton Spesial",
          "Dimsum Pangsit Spesial",
        ],
      },
    ],
  },
  {
    category: "Nashville Sauce Ala Waroeng",
    items: [
      {
        id: 18,
        name: "Chicken Nashville",
        price: 29091,
        option: ["Pedas", "Extra Pedas"],
      },
      {
        id: 19,
        name: "Sirloin Nashville",
        price: 35455,
        option: ["Pedas", "Extra Pedas"],
      },
      {
        id: 20,
        name: "Tenderloin Nashville",
        price: 36364,
        option: ["Pedas", "Extra Pedas"],
      },
    ],
  },
  {
    category: "Dimsum Series (Isi 3 pcs)",
    items: [
      { id: 21, name: "Dimsum Kulit Tahu (3 pcs)", price: 17273 },
      { id: 22, name: "Dimsum Wonton Spesial (3 pcs)", price: 17273 },
      { id: 23, name: "Dimsum Pangsit Spesial (3 pcs)", price: 17273 },
    ],
  },
  {
    category: "Steak Ala Waroeng (Brown Sauce)",
    items: [
      { id: 24, name: "Chicken Double (Brown Sauce)", price: 39545 },
      { id: 25, name: "Sirloin Double (Brown Sauce)", price: 46364 },
      { id: 26, name: "Tenderloin Double (Brown Sauce)", price: 49545 },
      { id: 27, name: "Chicken (Brown Sauce)", price: 25909 },
      { id: 28, name: "Sirloin (Brown Sauce)", price: 31818 },
      { id: 29, name: "Tenderloin (Brown Sauce)", price: 33636 },
      { id: 30, name: "Dori Steak (Brown Sauce)", price: 29545 },
      {
        id: 31,
        name: "Steak Waroeng - Chicken, Sirloin, Udang (Brown Sauce)",
        price: 39545,
      },
      { id: 32, name: "Cordon Bleu (Brown Sauce)", price: 37273 },
    ],
  },
  {
    category: "Steak Ala Waroeng (Cheese Sauce)",
    items: [
      { id: 33, name: "Chicken Double (Cheese Sauce)", price: 46364 },
      { id: 34, name: "Sirloin Double (Cheese Sauce)", price: 50909 },
      { id: 35, name: "Tenderloin Double (Cheese Sauce)", price: 56364 },
      { id: 36, name: "Chicken (Cheese Sauce)", price: 29545 },
      { id: 37, name: "Sirloin (Cheese Sauce)", price: 35455 },
      { id: 38, name: "Tenderloin (Cheese Sauce)", price: 37273 },
      { id: 39, name: "Dori Steak (Cheese Sauce)", price: 35455 },
      {
        id: 40,
        name: "Steak Waroeng - Chicken, Sirloin, Udang (Cheese Sauce)",
        price: 44545,
      },
      { id: 41, name: "Cordon Bleu (Cheese Sauce)", price: 40909 },
    ],
  },
  {
    category: "Steak Grill (Lokal & Premium)",
    items: [
      { id: 42, name: "Chicken BBQ", price: 37273 },
      { id: 43, name: "Chicken Mushroom", price: 34545 },
      { id: 44, name: "Chicken Pepper", price: 34545 },
      { id: 45, name: "Dori BBQ", price: 45455 },
      { id: 46, name: "Dori Grill", price: 36364 },
      { id: 47, name: "Beef Steak", price: 47273 },
      { id: 48, name: "Beef Blackpepper", price: 47273 },
      {
        id: 49,
        name: "Beef Bulky (Kentang / Spaghetty)",
        price: 59545,
        option: ["Kentang", "Spaghetty"],
      },
      { id: 50, name: "Beef BBQ", price: 90909 },
      { id: 51, name: "Australian Sirloin (Premium)", price: 116364 },
      { id: 52, name: "Wagyu Meltique (Premium)", price: 105455 },
    ],
  },
  {
    category: "Rice Series & Paket Hemat",
    items: [
      { id: 53, name: "Rice Bowl Chicken", price: 17727 },
      { id: 54, name: "Rice Bowl Dori", price: 19091 },
      { id: 55, name: "Chicken Sambal Korek", price: 31818 },
      { id: 56, name: "Dori Sambal Korek", price: 36364 },
      { id: 57, name: "Beef Sambal Korek", price: 37273 },
      { id: 58, name: "Beef Slice", price: 29545 },
      { id: 59, name: "Saikoro", price: 40909 },
      { id: 60, name: "Beef Sozis", price: 29545 },
      {
        id: 61,
        name: "Paket Mix Double (Chicken & Sirloin + Fresh Lime)",
        price: 55455,
      },
      {
        id: 62,
        name: "Paket Chicko (Chicken + Nasi + Mix Veg + Teh Manis)",
        price: 30909,
      },
      {
        id: 63,
        name: "Paket Sirlo (Sirloin + Nasi + Mix Veg + Teh Manis)",
        price: 36364,
      },
    ],
  },
  {
    category: "Pasta & Snacks",
    items: [
      { id: 64, name: "Spaghetti Beef Spicy", price: 23636 },
      { id: 65, name: "Spaghetti Bolognese", price: 20909 },
      { id: 66, name: "Kentang Lokal", price: 12727 },
      { id: 67, name: "Fries", price: 16364 },
      { id: 68, name: "Chicken Pop Crunchy", price: 18182 },
      { id: 69, name: "Fish Pop Crunchy", price: 18182 },
      { id: 70, name: "Drumstick", price: 20000 },
      { id: 71, name: "Cheese Wedges", price: 17273 },
      { id: 72, name: "Cheese Fries", price: 21818 },
      { id: 73, name: "Cheese Sozis Fries", price: 20909 },
    ],
  },
  {
    category: "Kids Meal & Ice Cream",
    items: [
      { id: 74, name: "Kids Meal Chicken (+ Susu UHT)", price: 36364 },
      { id: 75, name: "Kids Meal Spaghetti (+ Susu UHT)", price: 37273 },
      { id: 76, name: "Kids Meal Dori (+ Susu UHT)", price: 36364 },
      {
        id: 77,
        name: "Ice Cream",
        price: 9091,
        option: ["Vanilla", "Chocolate", "Strawberry"],
      },
    ],
  },
  {
    category: "Tea & Others",
    items: [
      { id: 78, name: "Lemon Tea", price: 19091, option: ["Ice", "Hot"] },
      { id: 79, name: "Lychee Tea", price: 19091, option: ["Ice", "Hot"] },
      { id: 80, name: "Fresh Lime", price: 18182, option: ["Ice", "Hot"] },
      { id: 81, name: "Honey Lime", price: 19091, option: ["Ice", "Hot"] },
      { id: 82, name: "Teh Manis", price: 12727, option: ["Ice", "Hot"] },
      { id: 83, name: "Teh Tawar", price: 8636, option: ["Ice", "Hot"] },
      { id: 84, name: "Orange", price: 20909 },
      { id: 85, name: "Air Mineral Botol", price: 10909 },
    ],
  },
  {
    category: "Milkshake & Float",
    items: [
      {
        id: 86,
        name: "Milkshake",
        price: 21818,
        option: ["Chocolate", "Strawberry", "Vanilla"],
      },
      {
        id: 87,
        name: "Milkshake Special (Extra Ice Cream)",
        price: 25455,
        option: ["Chocolate", "Strawberry", "Vanilla"],
      },
      { id: 88, name: "Orange Float", price: 24545 },
      { id: 89, name: "Milky Strawberry", price: 21818 },
      { id: 90, name: "Lemon Squash Float", price: 20909 },
      { id: 91, name: "Lychee Squash Float", price: 20909 },
    ],
  },
  {
    category: "Coffee",
    items: [
      { id: 92, name: "Espresso", price: 14545 },
      { id: 93, name: "Americano", price: 21818 },
      { id: 94, name: "Cappucino", price: 22727 },
      { id: 95, name: "Honey Latte", price: 23636 },
      { id: 96, name: "Kopi Susu Gula Aren", price: 24545 },
      { id: 97, name: "Vanilla Latte", price: 24545 },
      { id: 98, name: "Caramel Latte", price: 24545 },
      { id: 99, name: "Café Latte", price: 25455 },
      { id: 100, name: "Milky Dreamy Latte", price: 29091 },
      { id: 101, name: "Caramel Machiato", price: 29091 },
    ],
  },
  {
    category: "Additional (Menu Tambahan)",
    items: [
      { id: 102, name: "Extra Saikoro", price: 11818 },
      { id: 103, name: "Extra Kentang", price: 3636 },
      { id: 104, name: "Nasi", price: 7727 },
      { id: 105, name: "Telur", price: 6818 },
      { id: 106, name: "Extra Brown Sauce", price: 8182 },
      { id: 107, name: "Extra Cheese Sauce", price: 11818 },
      {
        id: 108,
        name: "Extra Nashville Sauce",
        price: 8182,
        option: ["Pedas", "Extra Pedas"],
      },
      { id: 109, name: "Sambal Korek", price: 6818 },
    ],
  },
];

let cart = [];
let historyTrans = [];

// HELPER & VALIDASI
function formatRupiah(number) {
  if (typeof number !== "number" || isNaN(number)) {
    return "Rp 0";
  }
  return "Rp " + Math.round(number).toLocaleString("id-ID");
}

// FETCH API UNTUK INFO CUACA & REKOMENDASI MENU
async function getWeatherRecom() {
  // KOORDINAT AREA BOGOR
  const url =
    "https://api.open-meteo.com/v1/forecast?latitude=-6.570324153280059&longitude=106.80472488618987&current=temperature_2m,weather_code&timezone=Asia%2FJakarta";

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    const data = await response.json();
    const temp = data.current.temperature_2m;
    const code = data.current.weather_code;

    // KODE CUACA WMO : 51-99 GERIMIS, HUJAN, ATAU BADAI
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
  } catch (error) {
    return "REKOMENDASI MENU  : Cobain Steak Waroeng (Chicken, Sirloin, Udang) + Lychee Tea!";
  }
}

// FUNGSI CHECKOUT & ANTRIAN
function processCheckout(trxData, callback) {
  historyTrans.push(trxData);
  cart = [];
  if (typeof callback === "function") {
    callback(trxData);
  }
}

function printReceipt(trx) {
  console.log("\nTRANSAKSI BERHASIL! STRUK PEMBAYARAN:");
  console.log(`Kode Struk : ${trx.code}`);
  console.log(`Waktu      : ${trx.time}`);
  console.log(`Pemesan    : ${trx.customer}`);
  console.log(`Total      : ${formatRupiah(trx.total)}`);
  console.log(`Bayar      : ${formatRupiah(trx.pay)}`);
  console.log(`Kembalian  : ${formatRupiah(trx.change)}`);
}

function sendQueue(code) {
  return new Promise((resolve, reject) => {
    if (!code) {
      reject(new Error("\nKode transaksi tidak valid!"));
      return;
    }
    setTimeout(() => {
      resolve(`\nPesanan ${code} sudah masuk antrian masak!`);
    }, 1000);
  });
}

// MENAMPILKAN KATEGORI & DAFTAR MENU
async function foodOrderMenu(rl) {
  while (true) {
    console.log(restoApp.getHeader("PILIH KATEGORI MENU"));
    categoryMenu.forEach((kat, index) => {
      console.log(`${index + 1}. ${kat.category} (${kat.items.length} menu)`);
    });
    console.log("0. Kembali ke Menu Utama");
    console.log("-------------------------------------------------------");

    const selectKat = Number(await rl.question("Pilih nomor kategori: "));
    if (selectKat === 0) return;

    const selectedCategory = categoryMenu[selectKat - 1];
    if (!selectedCategory) {
      console.log("\nNomor kategori tidak valid!");
      continue;
    }

    console.log("\n=======================================================");
    console.log(`   KATEGORI: ${selectedCategory.category.toUpperCase()}`);
    console.log("=======================================================");

    selectedCategory.items.forEach((item, index) => {
      console.log(`${index + 1}. ${item.name}`);
      console.log(
        `   Harga: ${formatRupiah(item.price)} (Belum termasuk pajak 10%)`,
      );
    });
    console.log("0. Kembali ke Daftar Kategori");
    console.log("-------------------------------------------------------");

    const selectMenu = Number(
      await rl.question("Pilih nomor menu yang ingin dipesan: "),
    );
    if (selectMenu === 0) continue;

    const selectedMenu = selectedCategory.items[selectMenu - 1];
    if (!selectedMenu) {
      console.log("\nNomor menu tidak valid!");
      continue;
    }

    const { name: menuName, price: menuPrice, option } = selectedMenu;
    let fullItemName = menuName;

    if (Array.isArray(option) && option.length > 0) {
      console.log("\nPilih Varian:");
      for (let i = 0; i < option.length; i++) {
        console.log(`${i + 1}. ${option[i]}`);
      }

      const selectOption = Number(
        await rl.question(`Masukkan nomor varian (1-${option.length}): `),
      );

      if (
        selectOption < 1 ||
        selectOption > option.length ||
        isNaN(selectOption)
      ) {
        console.log("\nPilihan varian tidak valid! Pesanan dibatalkan.");
        continue;
      }
      fullItemName += ` [${option[selectOption - 1]}]`;
    }

    const amount = Number(await rl.question("Masukkan jumlah porsi: "));
    if (typeof amount !== "number" || isNaN(amount) || amount <= 0) {
      console.log("\nJumlah porsi harus lebih dari 0!");
      continue;
    }

    const itemsCart = cart.find((k) => k.name === fullItemName);
    if (itemsCart) {
      itemsCart.amount += amount;
    } else {
      cart.push({
        category: selectedCategory.category,
        name: fullItemName,
        price: menuPrice,
        amount: amount,
      });
    }
    console.log(
      `\nBerhasil menambahkan ${amount}x "${fullItemName}" ke keranjang!`,
    );
    const lanjut = await rl.question("Ingin pesan menu lain? (y/n): ");
    if (lanjut.toLowerCase() !== "y") return;
  }
}

// KERANJANG BELANJA & CHECKOUT
async function menuCart(rl) {
  while (true) {
    console.log(restoApp.getHeader("KERANJANG ANDA"));

    if (!Array.isArray(cart) || cart.length === 0) {
      console.log(
        "Keranjang masih kosong. Silakan pesan makanan terlebih dahulu.",
      );
      await rl.question("\nTekan ENTER untuk kembali ke Menu Utama...");
      return;
    }

    let subtotal = 0;
    cart.forEach((item, index) => {
      const totalItem = item.price * item.amount;
      subtotal += totalItem;
      console.log(`${index + 1}. [${item.category}] ${item.name}`);
      console.log(
        `   ${item.amount}x @ ${formatRupiah(item.price)} = ${formatRupiah(totalItem)}`,
      );
    });

    const tax = restoApp.calculateTax(subtotal);
    const grandTotal = subtotal + tax;

    console.log("-------------------------------------------------------");
    console.log(`Subtotal        : ${formatRupiah(subtotal)}`);
    console.log(`Pajak Resto 10% : ${formatRupiah(tax)}`);
    console.log(`TOTAL BAYAR     : ${formatRupiah(grandTotal)}`);
    console.log("-------------------------------------------------------");
    console.log("1. Checkout & Bayar Sekarang");
    console.log("2. Hapus Item dari Keranjang");
    console.log("3. Kosongkan Keranjang");
    console.log("0. Kembali ke Menu Utama");

    const action = await rl.question("Pilih aksi keranjang: ");

    if (action === "1") {
      let customerName = "";
      do {
        customerName = await rl.question(
          "Masukkan nama customer (wajib diisi): ",
        );
        if (!customerName.trim()) {
          console.log("\nNama customer tidak boleh kosong!");
        }
      } while (!customerName.trim());

      const paymentAmount = Number(
        await rl.question(
          `Masukkan Uang Pembayaran (Min ${formatRupiah(grandTotal)}): `,
        ),
      );
      if (isNaN(paymentAmount) || paymentAmount < Math.round(grandTotal)) {
        console.log("\nUang pembayaran kurang atau tidak valid!");
        continue;
      }

      const change = paymentAmount - Math.round(grandTotal);
      const now = new Date();
      const transTime =
        now instanceof Date ? now.toLocaleString("id-ID") : "Waktu tidak valid";
      const transCode = "WS-" + Date.now().toString().slice(-5);

      const newTransaction = {
        code: transCode,
        time: transTime,
        customer: customerName.trim(),
        items: [...cart],
        subtotal,
        tax,
        total: Math.round(grandTotal),
        pay: paymentAmount,
        change,
      };

      processCheckout(newTransaction, printReceipt);

      await sendQueue(transCode)
        .then((kitchenStatus) => {
          console.log(kitchenStatus);
        })
        .catch((err) => {
          console.log(`Error: ${err.message}`);
        });

      await rl.question("\nTekan ENTER untuk kembali ke Menu Utama...");
      return;
    } else if (action === "2") {
      const noDelete = Number(
        await rl.question("Masukkan nomor item yang ingin dihapus: "),
      );
      if (noDelete >= 1 && noDelete <= cart.length) {
        const deleted = cart.splice(noDelete - 1, 1);
        console.log(`Item "${deleted[0].name}" berhasil dihapus.`);
      } else {
        console.log("\nNomor item tidak valid!");
      }
    } else if (action === "3") {
      cart = [];
      console.log("\nKeranjang berhasil dikosongkan.");
      continue;
    } else if (action === "0") {
      return;
    } else {
      console.log("\nPilihan tidak valid!");
    }
  }
}

// HISTORY TRANSAKSI
async function menuHistoryTrans(rl) {
  console.log(
    restoApp.getHeader(`HISTORY TRANSAKSI (${historyTrans.length} transaksi)`),
  );

  if (historyTrans.length === 0) {
    console.log("Belum ada transaksi yang tercatat.");
  } else {
    historyTrans.forEach((trx, index) => {
      const totalItemTrx = trx.items.reduce((sum, i) => sum + i.amount, 0);
      console.log(
        `\n${index + 1}. Kode Struk: ${trx.code} | Waktu: ${trx.time}`,
      );
      console.log(`   Pemesan: ${trx.customer} (${totalItemTrx} item)`);
      trx.items.forEach((item) => {
        console.log(
          `   - ${item.amount}x ${item.name} (${formatRupiah(item.price * item.amount)})`,
        );
      });
      console.log(
        `   Total Pembayaran: ${formatRupiah(trx.total)} (Tunai: ${formatRupiah(trx.pay)}, Kembali: ${formatRupiah(trx.change)})`,
      );
    });
  }
  await rl.question("\nTekan ENTER untuk kembali ke Menu Utama...");
}

// MAIN LOOP PROGRAM
async function main() {
  const rl = readline.createInterface({ input, output });

  try {
    const weatherBanner = await getWeatherRecom();

    while (true) {
      const totalItemCart = cart.reduce((sum, i) => sum + i.amount, 0);
      console.log(restoApp.getHeader("SELAMAT DATANG"));
      console.log(weatherBanner);
      console.log("-------------------------------------------------------");
      console.log("1. Lihat Daftar Menu & Pesan");
      console.log(`2. Keranjang Belanja (${totalItemCart} item)`);
      console.log(`3. History Transaksi (${historyTrans.length} Transaksi)`);
      console.log("0. Keluar");
      console.log("-------------------------------------------------------");

      const choice = await rl.question("Pilih menu utama: ");
      switch (choice) {
        case "1":
          await foodOrderMenu(rl);
          break;
        case "2":
          await menuCart(rl);
          break;
        case "3":
          await menuHistoryTrans(rl);
          break;
        case "0":
          console.clear();
          console.log(`Terima kasih telah berkunjung ke ${restoApp.name}!`);
          rl.close();
          return;
        default:
          console.log("\nPilihan tidak valid!");
          break;
      }
    }
  } catch (error) {
    console.error("\nTerjadi kesalahan pada sistem:", error.message);
    rl.close();
  }
}

main();
