import readline from "readline/promises";
import { stdin as input, stdout as output } from "process";
import moment from "moment";

import { restoApp } from "./config/appConfig.js";
import { categoryMenu } from "./data/menu.js";
import formatRupiah from "./utils/formatter.js";
import * as cartService from "./services/cartService.js";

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
      option.forEach((opt, i) => console.log(`${i + 1}. ${opt}`));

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
    try {
      cartService.addToCart(
        selectedCategory.category,
        fullItemName,
        menuPrice,
        amount,
      );
      console.log(
        `\nBerhasil menambahkan ${amount}x "${fullItemName}" ke keranjang!`,
      );
    } catch (err) {
      console.log(`\n[Error Input]: ${err.message}`);
      continue;
    }

    const lanjut = await rl.question("Ingin pesan menu lain? (y/n): ");
    if (lanjut.toLowerCase() !== "y") return;
  }
}

async function menuCart(rl) {
  while (true) {
    console.log(restoApp.getHeader("KERANJANG ANDA"));
    const currentCart = cartService.getCart();

    if (currentCart.length === 0) {
      console.log(
        "Keranjang masih kosong. Silakan pesan makanan terlebih dahulu.",
      );
      await rl.question("\nTekan ENTER untuk kembali ke Menu Utama...");
      return;
    }

    currentCart.forEach((item, index) => {
      const totalItem = item.price * item.amount;
      console.log(`${index + 1}. [${item.category}] ${item.name}`);
      console.log(
        `   ${item.amount}x @ ${formatRupiah(item.price)} = ${formatRupiah(totalItem)}`,
      );
    });

    const { subtotal, tax, grandTotal } = cartService.getCartSummary();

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
      let customerName;
      do {
        customerName = await rl.question(
          "Masukkan nama customer (wajib diisi): ",
        );
        if (!customerName.trim())
          console.log("\nNama customer tidak boleh kosong!");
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

      const newTransaction = {
        code: "WS-" + Date.now().toString().slice(-5),
        time: moment().format("DD/MM/YYYY HH:mm:ss"),
        customer: customerName.trim(),
        items: [...currentCart],
        subtotal,
        tax,
        total: Math.round(grandTotal),
        pay: paymentAmount,
        change: paymentAmount - Math.round(grandTotal),
      };

      try {
        await cartService.processCheckout(
          newTransaction,
          cartService.printReceipt,
        );
        const kitchenStatus = await cartService.sendQueue(newTransaction.code);
        console.log(kitchenStatus);
      } catch (err) {
        console.log(`\n[Error Transaksi]: ${err.message}`);
      }

      await rl.question("\nTekan ENTER untuk kembali ke Menu Utama...");
      return;
    } else if (action === "2") {
      const noDelete = Number(
        await rl.question("Masukkan nomor item yang ingin dihapus: "),
      );
      try {
        const deleted = cartService.removeFromCart(noDelete - 1);
        console.log(`Item "${deleted.name}" berhasil dihapus.`);
      } catch (err) {
        console.log(`\n[Error Hapus]: ${err.message}`);
      }
    } else if (action === "3") {
      cartService.clearCart();
      console.log("\nKeranjang berhasil dikosongkan.");
    } else if (action === "0") {
      return;
    } else {
      console.log("\nPilihan tidak valid!");
    }
  }
}

async function menuHistoryTrans(rl) {
  const history = cartService.getHistory();
  console.log(
    restoApp.getHeader(`HISTORY TRANSAKSI (${history.length} transaksi)`),
  );

  if (history.length === 0) {
    console.log("Belum ada transaksi yang tercatat.");
  } else {
    history.forEach((trx, index) => {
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

async function main() {
  const rl = readline.createInterface({ input, output });

  try {
    const weatherBanner = await cartService.getWeatherRecom();

    while (true) {
      const totalItemCart = cartService
        .getCart()
        .reduce((sum, i) => sum + i.amount, 0);
      const historyCount = cartService.getHistory().length;

      console.log(restoApp.getHeader("SELAMAT DATANG"));
      console.log(weatherBanner);
      console.log("-------------------------------------------------------");
      console.log("1. Lihat Daftar Menu & Pesan");
      console.log(`2. Keranjang Belanja (${totalItemCart} item)`);
      console.log(`3. History Transaksi (${historyCount} Transaksi)`);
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
    if (error.code === "ABORT_ERR") {
      console.log(
        `\n\nProgram dihentikan (Ctrl+C). Terima kasih telah berkunjung ke ${restoApp.name}!`,
      );
    } else {
      console.error("\nTerjadi kesalahan fatal pada sistem:", error);
    }
  } finally {
    rl.close();
  }
}

main();
