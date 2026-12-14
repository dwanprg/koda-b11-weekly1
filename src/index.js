import readline from "readline/promises";
import { stdin as input, stdout as output } from "process";
import moment from "moment";
import { restoApp } from "./config/appConfig.js";
import { categoryMenu } from "./data/menu.js";
import formatRupiah from "./utils/formatter.js";
import * as cartService from "./services/cartService.js";

async function foodOrderMenu(rl) {
  while (true) {
    console.log(restoApp.getHeader("SELECT MENU CATEGORY: "));
    categoryMenu.forEach((kat, index) => {
      console.log(`${index + 1}. ${kat.category} (${kat.items.length} menu)`);
    });
    console.log("0. Back to Main Menu");
    console.log("-------------------------------------------------------");

    const selectKat = Number(await rl.question("Select a category number: "));
    if (selectKat === 0) return;

    const selectedCategory = categoryMenu[selectKat - 1];
    if (!selectedCategory) {
      console.log("\nInvalid category number!");
      continue;
    }

    console.log("\n=======================================================");
    console.log(`   CATEGORY: ${selectedCategory.category.toUpperCase()}`);
    console.log("=======================================================");

    selectedCategory.items.forEach((item, index) => {
      console.log(`${index + 1}. ${item.name}`);
      console.log(
        `   Price: ${formatRupiah(item.price)} (Not including a 10% tax)`,
      );
    });
    console.log("0. Back to Category List");
    console.log("-------------------------------------------------------");

    const selectMenu = Number(
      await rl.question("Select the menu number you would like to order: "),
    );
    if (selectMenu === 0) continue;

    const selectedMenu = selectedCategory.items[selectMenu - 1];
    if (!selectedMenu) {
      console.log("\nInvalid menu number!");
      continue;
    }

    const { name: menuName, price: menuPrice, option } = selectedMenu;
    let fullItemName = menuName;

    if (Array.isArray(option) && option.length > 0) {
      console.log("\nSelect Variant: ");
      option.forEach((opt, i) => console.log(`${i + 1}. ${opt}`));

      const selectOption = Number(
        await rl.question(`Enter the variant number (1-${option.length}): `),
      );
      if (
        selectOption < 1 ||
        selectOption > option.length ||
        isNaN(selectOption)
      ) {
        console.log("\nInvalid variant selection! Order has been canceled.");
        continue;
      }
      fullItemName += ` [${option[selectOption - 1]}]`;
    }

    const amount = Number(await rl.question("Enter the number of servings:"));
    try {
      cartService.addToCart(
        selectedCategory.category,
        fullItemName,
        menuPrice,
        amount,
      );
      console.log(
        `\nSuccessfully added ${amount}x "${fullItemName}" to the cart!`,
      );
    } catch (err) {
      console.log(`\n[Error Input]: ${err.message}`);
      continue;
    }

    const lanjut = await rl.question(
      "Would you like to order another menu? (y/n): ",
    );
    if (lanjut.toLowerCase() !== "y") return;
  }
}

async function menuCart(rl) {
  while (true) {
    console.log(restoApp.getHeader("YOUR CART"));
    const currentCart = cartService.getCart();

    if (currentCart.length === 0) {
      console.log("The cart is still empty. Please order food first.");
      await rl.question("\nPress ENTER to return to the Main Menu...");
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
    console.log(`SUB TOTAL           : ${formatRupiah(subtotal)}`);
    console.log(`RESTO TAX 10%       : ${formatRupiah(tax)}`);
    console.log(`GRAND TOTAL         : ${formatRupiah(grandTotal)}`);
    console.log("-------------------------------------------------------");
    console.log("1. Checkout & Pay Now");
    console.log("2. Remove Item from Cart");
    console.log("3. Empty Cart");
    console.log("0. Back to the Main Menu");

    const action = await rl.question("Select a shopping cart action: ");

    if (action === "1") {
      let customerName;
      do {
        customerName = await rl.question(
          "Enter the customer's name (required):",
        );
        if (!customerName.trim())
          console.log("\nThe customer name cannot be left blank!");
      } while (!customerName.trim());

      const paymentAmount = Number(
        await rl.question(
          `Enter Payment Amount (Min ${formatRupiah(grandTotal)}): `,
        ),
      );
      if (isNaN(paymentAmount) || paymentAmount < Math.round(grandTotal)) {
        console.log("\nThe payment amount is insufficient or invalid!");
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
        console.log(`\n[Transaction Error]: ${err.message}`);
      }

      await rl.question("\nPress ENTER to return to the Main Menu...");
      return;
    } else if (action === "2") {
      const noDelete = Number(
        await rl.question("Enter the item number you want to delete: "),
      );
      try {
        const deleted = cartService.removeFromCart(noDelete - 1);
        console.log(`Item "${deleted.name}" was successfully deleted.`);
      } catch (err) {
        console.log(`\n[Delete Error]: ${err.message}`);
      }
    } else if (action === "3") {
      cartService.clearCart();
      console.log("\nThe cart has been successfully emptied.");
    } else if (action === "0") {
      return;
    } else {
      console.log("\nInvalid selection!");
    }
  }
}

async function menuHistoryTrans(rl) {
  const history = cartService.getHistory();
  console.log(
    restoApp.getHeader(`TRANSACTION HISTORY (${history.length} transaction)`),
  );

  if (history.length === 0) {
    console.log("No transactions have been recorded yet.");
  } else {
    history.forEach((trx, index) => {
      const totalItemTrx = trx.items.reduce((sum, i) => sum + i.amount, 0);
      console.log(
        `\n${index + 1}. Receipt Code: ${trx.code} | Time: ${trx.time}`,
      );
      console.log(`   Customer: ${trx.customer} (${totalItemTrx} item)`);
      trx.items.forEach((item) => {
        console.log(
          `   - ${item.amount}x ${item.name} (${formatRupiah(item.price * item.amount)})`,
        );
      });
      console.log(
        `   Total Payment: ${formatRupiah(trx.total)} (Cash: ${formatRupiah(trx.pay)}, Change: ${formatRupiah(trx.change)})`,
      );
    });
  }
  await rl.question("\nPress ENTER to return to the Main Menu...");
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

      console.log(restoApp.getHeader("WELCOME"));
      console.log(weatherBanner);
      console.log("-------------------------------------------------------");
      console.log("1. View the Menu & Order");
      console.log(`2. Shopping Cart (${totalItemCart} item)`);
      console.log(`3. Transaction History (${historyCount} Transaction)`);
      console.log("0. Exit");
      console.log("-------------------------------------------------------");

      const choice = await rl.question("Select a main menu item: ");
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
          console.log(`Thank you for visiting ${restoApp.name}!`);
          rl.close();
          return;
        default:
          console.log("\nInvalid selection!");
          break;
      }
    }
  } catch (error) {
    if (error.code === "ABORT_ERR") {
      console.log(
        `\n\nThe program has been terminated (Ctrl+C). Thank you for visiting ${restoApp.name}!`,
      );
    } else {
      console.error("\nA fatal error has occurred in the system:", error);
    }
  } finally {
    rl.close();
  }
}

main();
