## WEEKLY 2

Tugas weekly membuat command line interface program pemesanan makanan, penentuan restonya harus terkenal, datanya diambil secara real, dan ketentuan tidak boleh sama. Mekanisme yang diharapkan meliputi pilihan menu utama, keranjang, dan history transaksi.

### JUDUL : PEMESANAN WAROENG STEAK & SHAKE BOGOR

---

## Struktur Folder

```text
koda-b11-weekly1/
├── .gitignore
├── eslint.config.js
├── package.json
├── package-lock.json
├── readme.md
├── receipts/            # hasil struk .txt (otomatis dibuat waktu checkout)
└── src/
    ├── index.js         # file utama CLI (menu, navigasi, input user)
    ├── config/
    │   └── appConfig.js # nama resto, pajak 10%, URL API cuaca
    ├── data/
    │   └── menu.js      # data 14 kategori & 109 menu
    ├── services/
    │   └── cartService.js # logika cuaca, keranjang, checkout, struk & antrian
    └── utils/
        └── formatter.js # format angka ke Rupiah
```

## Cara Menjalankan

1. Pastikan sudah install Node.js (disarankan v20+ biar aman sama ESLint).
2. Install package dulu:
   ```bash
   npm install
   ```
3. Karena proyek ini pakai ESModule (`"type": "module"`), jalankan dengan:
   ```bash
   npm start
   ```

Script lain yang bisa dipakai:
- `npm run dev` — jalanin program pakai mode `--watch` (auto reload)
- `npm run lint` — cek error/gaya penulisan pakai ESLint
- `npm run lint:fix` — rapikan error ESLint otomatis

## Alur Program

### 1. Notasi Deskriptif

**Menu Utama (`main`)**
1. Mulai program, siapkan `readline`, config resto, data menu, `cart`, dan `historyTrans`.
2. Ambil data cuaca Bogor dari API Open-Meteo buat bikin rekomendasi menu.
3. Tampilkan header, info cuaca, rekomendasi menu, dan pilihan:
   - `1` View the Menu & Order
   - `2` Shopping Cart
   - `3` Transaction History
   - `0` Exit
4. Jalankan fungsi sesuai pilihan user. Kalau pilih `0`, tampilkan pesan terima kasih, tutup `readline`, selesai. Kalau input ngaco, kasih pesan *"Invalid selection!"* lalu ulangi menu utama.

**Pemesanan Menu (`foodOrderMenu`)**
1. Tampilkan 14 kategori menu (`0` buat balik ke menu utama).
2. Pilih kategori, lalu tampilkan daftar menu dan harganya (belum termasuk pajak 10%).
3. Pilih menu. Kalau menunya punya varian (`option`), user wajib pilih varian dulu.
4. Masukkan jumlah porsi. Dicek dulu lewat `addToCart()` — kalau bukan angka atau `<= 0`, lempar error.
5. Kalau item dengan nama dan varian yang sama udah ada di `cart`, tinggal tambah jumlahnya. Kalau belum, masukin sebagai item baru.
6. Tanya mau pesan lagi (`y/n`). Kalau `y`, balik ke pilih kategori; selain itu balik ke menu utama.

**Keranjang & Checkout (`menuCart`)**
1. Kalau `cart` kosong, tampilkan pesan kosong dan tunggu ENTER buat balik ke menu utama.
2. Kalau ada isi, hitung `subtotal`, pajak 10% (`tax`), dan `grandTotal` lalu tampilkan semua rinciannya.
3. User pilih aksi:
   - `1` Checkout & Pay Now: input nama pemesan (wajib diisi), input uang bayar (minimal sebesar `grandTotal`), buat kode struk `WS-xxxxx` & timestamp pakai `moment`, simpan ke `historyTrans`, kosongkan `cart`, simpan struk `.txt` ke folder `receipts/`, cetak struk, lalu simulasi masuk antrian dapur.
   - `2` Remove Item from Cart: hapus 1 item berdasarkan nomor urut.
   - `3` Empty Cart: kosongkan semua isi keranjang.
   - `0` Back to the Main Menu.

### 2. Flowchart

**Menu Utama (`main`)**

```mermaid
flowchart LR
    s@{ shape: sm-circ, label: "start" }
    init@{ shape: hex, label: "DECLARE cart = [], historyTrans = []" }
    api@{ shape: rect, label: "weatherBanner <- AWAIT getWeatherRecom()" }
    menu@{ shape: lean-r, label: "Output Header, weatherBanner, Menu Utama & Input choice" }
    d1@{ shape: diam, label: "choice == '1'?" }
    d2@{ shape: diam, label: "choice == '2'?" }
    d3@{ shape: diam, label: "choice == '3'?" }
    d0@{ shape: diam, label: "choice == '0'?" }
    p1@{ shape: rect, label: "AWAIT foodOrderMenu(rl)" }
    p2@{ shape: rect, label: "AWAIT menuCart(rl)" }
    p3@{ shape: rect, label: "AWAIT menuHistoryTrans(rl)" }
    err@{ shape: lean-r, label: "Output: Invalid selection!" }
    bye@{ shape: lean-r, label: "Output: Thank you & rl.close()" }
    s2@{ shape: framed-circle, label: "stop" }

    s --> init --> api --> menu --> d1
    d1 -- Ya --> p1 --> menu
    d1 -- Tidak --> d2
    d2 -- Ya --> p2 --> menu
    d2 -- Tidak --> d3
    d3 -- Ya --> p3 --> menu
    d3 -- Tidak --> d0
    d0 -- Ya --> bye --> s2
    d0 -- Tidak --> err --> menu
```

**Pemesanan Menu (`foodOrderMenu`)**

```mermaid
flowchart LR
    s@{ shape: sm-circ, label: "start foodOrderMenu" }
    kat@{ shape: lean-r, label: "Output Daftar Kategori & Input selectKat" }
    dk0@{ shape: diam, label: "selectKat == 0?" }
    dkv@{ shape: diam, label: "selectedCategory valid?" }
    mn@{ shape: lean-r, label: "Output Daftar Menu & Input selectMenu" }
    dm0@{ shape: diam, label: "selectMenu == 0?" }
    dmv@{ shape: diam, label: "selectedMenu valid?" }
    dopt@{ shape: diam, label: "Ada option varian?" }
    vopt@{ shape: lean-r, label: "Input selectOption" }
    dvv@{ shape: diam, label: "selectOption valid?" }
    qty@{ shape: lean-r, label: "Input amount" }
    dqv@{ shape: diam, label: "amount > 0?" }
    add@{ shape: rect, label: "addToCart()" }
    lagi@{ shape: lean-r, label: "Input lanjut (y/n)" }
    dlagi@{ shape: diam, label: "lanjut == 'y'?" }
    ret@{ shape: framed-circle, label: "return" }

    s --> kat --> dk0
    dk0 -- Ya --> ret
    dk0 -- Tidak --> dkv
    dkv -- Tidak --> kat
    dkv -- Ya --> mn --> dm0
    dm0 -- Ya --> kat
    dm0 -- Tidak --> dmv
    dmv -- Tidak --> kat
    dmv -- Ya --> dopt
    dopt -- Ya --> vopt --> dvv
    dvv -- Tidak --> kat
    dvv -- Ya --> qty
    dopt -- Tidak --> qty
    qty --> dqv
    dqv -- Tidak --> kat
    dqv -- Ya --> add --> lagi --> dlagi
    dlagi -- Ya --> kat
    dlagi -- Tidak --> ret
```

**Keranjang & Checkout (`menuCart`)**

```mermaid
flowchart LR
    s@{ shape: sm-circ, label: "start menuCart" }
    demp@{ shape: diam, label: "cart kosong?" }
    msemp@{ shape: lean-r, label: "Output: Cart is empty" }
    calc@{ shape: rect, label: "getCartSummary()" }
    act@{ shape: lean-r, label: "Output Cart & Input action (1/2/3/0)" }
    da1@{ shape: diam, label: "action == '1'?" }
    da2@{ shape: diam, label: "action == '2'?" }
    da3@{ shape: diam, label: "action == '3'?" }
    da0@{ shape: diam, label: "action == '0'?" }
    cname@{ shape: lean-r, label: "Input customerName" }
    dname@{ shape: diam, label: "customerName kosong?" }
    cpay@{ shape: lean-r, label: "Input paymentAmount" }
    dpay@{ shape: diam, label: "paymentAmount >= grandTotal?" }
    trx@{ shape: rect, label: "processCheckout(save .txt, printReceipt) & AWAIT sendQueue()" }
    del@{ shape: rect, label: "removeFromCart()" }
    clr@{ shape: rect, label: "clearCart()" }
    ret@{ shape: framed-circle, label: "return" }

    s --> demp
    demp -- Ya --> msemp --> ret
    demp -- Tidak --> calc --> act --> da1
    da1 -- Ya --> cname --> dname
    dname -- Ya --> cname
    dname -- Tidak --> cpay --> dpay
    dpay -- Tidak --> demp
    dpay -- Ya --> trx --> ret
    da1 -- Tidak --> da2
    da2 -- Ya --> del --> demp
    da2 -- Tidak --> da3
    da3 -- Ya --> clr --> demp
    da3 -- Tidak --> da0
    da0 -- Ya --> ret
    da0 -- Tidak --> demp
```

### 3. Pseudo-code

```text
PROGRAM PemesananWaroengSteakBogor

DECLARE cart : ARRAY
DECLARE historyTrans : ARRAY
DECLARE taxRate : DOUBLE
DECLARE weatherBanner : STRING

cart <- []
historyTrans <- []
taxRate <- 0.1

FUNCTION calculateTax(subtotal : DOUBLE) : DOUBLE
    RETURN subtotal * taxRate
ENDFUNCTION

FUNCTION getWeatherRecom() : STRING
    TRY
        FETCH data FROM "https://api.open-meteo.com/v1/forecast (Bogor)"
        temp <- data.current.temperature_2m
        code <- data.current.weather_code

        IF (code >= 51 AND code <= 99) OR temp < 25 THEN
            condition <- "Rainy / Cool"
            recom <- "Try Chicken Double (Brown Sauce) + Hot Honey Lime / Cappucino."
        ELSE IF temp >= 30 THEN
            condition <- "Hot / Sunny"
            recom <- "Try Puas Banget Chicken + Ice Lemon Tea / Ice Cream."
        ELSE
            condition <- "Sunny / Cloudy"
            recom <- "Try Tenderloin Double + Milkshake Special or Lychee Squash Float."
        ENDIF

        RETURN "BOGOR WEATHER INFO : " + temp + "°C (" + condition + ") | MENU RECOMMENDATION : " + recom
    CATCH error
        RETURN "MENU RECOMMENDATION : Try Steak Waroeng - Chicken, Sirloin, Udang + Lychee Tea!"
    ENDTRY
ENDFUNCTION

// MAIN PROGRAM
weatherBanner <- CALL getWeatherRecom()

WHILE TRUE DO
    OUTPUT weatherBanner
    OUTPUT "1. View the Menu & Order"
    OUTPUT "2. Shopping Cart"
    OUTPUT "3. Transaction History"
    OUTPUT "0. Exit"
    INPUT choice

    IF choice == "1" THEN
        CALL foodOrderMenu()
    ELSE IF choice == "2" THEN
        CALL menuCart()
    ELSE IF choice == "3" THEN
        CALL menuHistoryTrans()
    ELSE IF choice == "0" THEN
        OUTPUT "Thank you for visiting Waroeng Steak & Shake Bogor!"
        BREAK
    ELSE
        OUTPUT "Invalid selection!"
    ENDIF
ENDWHILE

ENDPROGRAM
```
