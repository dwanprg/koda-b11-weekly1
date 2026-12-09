## WEEKLY 1

Tugas weekly membuat command line interface program pemesanan makanan, penentuan restonya harus terkenal, datanya diambil secara real, dan ketentuan tidak boleh sama. Mekanisme yang diharapkan meliputi pilihan menu utama, keranjang, dan history transaksi.

### JUDUL : PEMESANAN WAROENG STEAK & SHAKE BOGOR

---

## Cara Menjalankan Program

1. Pastikan **Node.js** sudah terinstall (minimal v18 untuk fitur `fetch()`, diuji pada v21.14.0).
2. Pastikan di `package.json` tidak ada `"type": "module"` karena kode ini memakai CommonJS (`require`).
3. Jalankan di terminal:
   ```bash
   node index.js
   ```

---

## 1. Notasi Deskriptif

### A. Alur Utama Program (`main`)

1. Mulai.
2. Siapkan interface `readline`, data restoran **Waroeng Steak & Shake Bogor** (`restoApp`), 14 kategori menu (`categoryMenu`), array `cart`, dan array `historyTrans`.
3. Ambil info cuaca Bogor lewat API Open-Meteo (`getWeatherRecom`) untuk membuat rekomendasi menu (`weatherBanner`).
4. Tampilkan header `SELAMAT DATANG - WAROENG STEAK & SHAKE BOGOR`, info cuaca & rekomendasi menu, serta pilihan menu utama:
   - `1`: Lihat Daftar Menu & Pesan
   - `2`: Keranjang Belanja
   - `3`: History Transaksi
   - `0`: Keluar
5. Baca input pilihan menu utama (`choice`).
6. Jika `choice == "1"`, jalankan `foodOrderMenu()`, lalu kembali ke langkah 4.
7. Jika `choice == "2"`, jalankan `menuCart()`, lalu kembali ke langkah 4.
8. Jika `choice == "3"`, jalankan `menuHistoryTrans()`, lalu kembali ke langkah 4.
9. Jika `choice == "0"`, bersihkan layar terminal, tampilkan pesan terima kasih, tutup `readline`, dan selesai.
10. Jika input selain itu, tampilkan pesan _"Pilihan tidak valid!"_, lalu kembali ke langkah 4.

### B. Alur Pemesanan Menu (`foodOrderMenu`)

1. Mulai.
2. Tampilkan 14 kategori menu dan opsi `0` untuk kembali.
3. Masukkan nomor kategori (`selectKat`). Jika `0`, kembali ke menu utama. Jika tidak valid, tampilkan _"Nomor kategori tidak valid!"_ dan ulangi langkah 2.
4. Tampilkan daftar item menu beserta harganya di kategori tersebut.
5. Masukkan nomor menu (`selectMenu`). Jika `0`, kembali ke langkah 2. Jika tidak valid, tampilkan _"Nomor menu tidak valid!"_ dan ulangi langkah 2.
6. Jika menu punya varian (`option`), tampilkan pilihan varian dan minta input nomor varian (`selectOption`). Jika salah, batalkan dan kembali ke langkah 2.
7. Masukkan jumlah porsi (`amount`). Jika `<= 0` atau bukan angka, tampilkan pesan error dan kembali ke langkah 2.
8. Cek apakah item dengan nama dan varian yang sama sudah ada di `cart`:
   - Jika sudah ada, tambahkan jumlah porsinya (`amount`).
   - Jika belum ada, masukkan item baru ke array `cart`.
9. Tanya _"Ingin pesan menu lain? (y/n)"_ (`lanjut`). Jika `"y"`, ulangi dari langkah 2. Jika tidak, kembali ke menu utama.

### C. Alur Keranjang & Checkout (`menuCart`)

1. Mulai.
2. Cek apakah `cart` kosong. Jika kosong, tampilkan pesan keranjang kosong dan kembali ke menu utama setelah menekan ENTER.
3. Hitung `subtotal`, pajak 10% (`tax`), dan `grandTotal` (`subtotal + tax`), lalu tampilkan rinciannya.
4. Tampilkan pilihan aksi (`action`): `1` (Checkout & Bayar Sekarang), `2` (Hapus Item), `3` (Kosongkan Keranjang), atau `0` (Kembali ke Menu Utama).
5. Jika `action == "1"` (Checkout):
   - Input nama customer (`customerName`) sampai tidak kosong.
   - Input uang pembayaran (`paymentAmount`). Jika kurang dari `grandTotal` atau tidak valid, tampilkan pesan error dan ulangi langkah 2.
   - Hitung kembalian (`change`) dan buat kode struk (`WS-xxxxx`).
   - Jalankan `processCheckout()` untuk menyimpan transaksi ke `historyTrans`, mengosongkan `cart`, dan mencetak struk (`printReceipt`).
   - Jalankan `sendQueue()` untuk simulasi antrian dapur, lalu kembali ke menu utama setelah menekan ENTER.
6. Jika `action == "2"`, masukkan nomor item yang ingin dihapus dari `cart`, lalu kembali ke langkah 2.
7. Jika `action == "3"`, kosongkan array `cart`, lalu kembali ke langkah 2.
8. Jika `action == "0"`, kembali ke menu utama.

---

## 2. Flowchart (Diagram Alir)

### A. Flowchart Menu Utama (`main`)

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
    err@{ shape: lean-r, label: "Output: Pilihan tidak valid!" }
    bye@{ shape: lean-r, label: "Output: Terima kasih & rl.close()" }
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

### B. Sub-Flowchart Pemesanan Menu (`foodOrderMenu`)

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
    add@{ shape: rect, label: "Tambah / Update item ke cart" }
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

### C. Sub-Flowchart Keranjang & Checkout (`menuCart`)

```mermaid
flowchart LR
    s@{ shape: sm-circ, label: "start menuCart" }
    demp@{ shape: diam, label: "cart kosong?" }
    msemp@{ shape: lean-r, label: "Output: Keranjang masih kosong" }
    calc@{ shape: rect, label: "Hitung subtotal, tax (10%), grandTotal" }
    act@{ shape: lean-r, label: "Output Cart & Input action (1/2/3/0)" }
    da1@{ shape: diam, label: "action == '1'?" }
    da2@{ shape: diam, label: "action == '2'?" }
    da3@{ shape: diam, label: "action == '3'?" }
    da0@{ shape: diam, label: "action == '0'?" }
    cname@{ shape: lean-r, label: "Input customerName" }
    dname@{ shape: diam, label: "customerName kosong?" }
    cpay@{ shape: lean-r, label: "Input paymentAmount" }
    dpay@{ shape: diam, label: "paymentAmount >= grandTotal?" }
    trx@{ shape: rect, label: "processCheckout(printReceipt) & AWAIT sendQueue()" }
    del@{ shape: rect, label: "Hapus 1 item dari cart" }
    clr@{ shape: rect, label: "cart <- []" }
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

---

## 3. Pseudo-code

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
    DECLARE temp : DOUBLE
    DECLARE code : INTEGER
    DECLARE condition : STRING
    DECLARE recom : STRING

    TRY
        FETCH data FROM "https://api.open-meteo.com/v1/forecast (Koordinat Bogor)"
        temp <- data.current.temperature_2m
        code <- data.current.weather_code

        IF (code >= 51 AND code <= 99) OR temp < 25 THEN
            condition <- "Hujan / Sejuk"
            recom <- "Lagi dingin/hujan, pesan Chicken Double (Brown Sauce) + Hot Honey Lime / Cappucino."
        ELSE IF temp >= 30 THEN
            condition <- "Panas Terik"
            recom <- "Lagi panas, pesan Puas Banget Chicken + Ice Lemon Tea / Ice Cream."
        ELSE
            condition <- "Cerah / Berawan"
            recom <- "Cobain Tenderloin Double + Milkshake Special atau Lychee Squash Float."
        ENDIF

        RETURN "INFO CUACA BOGOR : " + temp + "°C (" + condition + ") | REKOMENDASI MENU : " + recom
    CATCH error
        RETURN "REKOMENDASI MENU : Cobain Steak Waroeng (Chicken, Sirloin, Udang) + Lychee Tea!"
    ENDTRY
ENDFUNCTION

FUNCTION foodOrderMenu()
    DECLARE selectKat : INTEGER
    DECLARE selectMenu : INTEGER
    DECLARE selectOption : INTEGER
    DECLARE amount : INTEGER
    DECLARE lanjut : STRING

    WHILE TRUE DO
        OUTPUT "Daftar Kategori Menu"
        INPUT selectKat

        IF selectKat == 0 THEN
            RETURN
        ENDIF

        IF categoryMenu[selectKat - 1] == NULL THEN
            OUTPUT "Nomor kategori tidak valid!"
        ELSE
            OUTPUT "Daftar Menu dalam Kategori"
            INPUT selectMenu

            IF selectMenu != 0 AND selectedMenu != NULL THEN
                IF selectedMenu.option != NULL THEN
                    OUTPUT "Daftar Varian"
                    INPUT selectOption
                    IF selectOption < 1 OR selectOption > LENGTH(selectedMenu.option) THEN
                        OUTPUT "Pilihan varian tidak valid! Pesanan dibatalkan."
                    ENDIF
                ENDIF

                INPUT amount
                IF amount <= 0 THEN
                    OUTPUT "Jumlah porsi harus lebih dari 0!"
                ELSE
                    cart <- cart + { category, name, price, amount }
                    OUTPUT "Berhasil menambahkan ke keranjang!"
                    INPUT lanjut
                    IF lanjut != "y" THEN
                        RETURN
                    ENDIF
                ENDIF
            ENDIF
        ENDIF
    ENDWHILE
ENDFUNCTION

FUNCTION menuCart()
    DECLARE subtotal : DOUBLE
    DECLARE tax : DOUBLE
    DECLARE grandTotal : DOUBLE
    DECLARE action : STRING
    DECLARE customerName : STRING
    DECLARE paymentAmount : DOUBLE
    DECLARE change : DOUBLE

    WHILE TRUE DO
        IF LENGTH(cart) == 0 THEN
            OUTPUT "Keranjang masih kosong. Silakan pesan makanan terlebih dahulu."
            RETURN
        ENDIF

        subtotal <- 0
        FOR EACH item IN cart DO
            subtotal <- subtotal + (item.price * item.amount)
        ENDFOR

        tax <- calculateTax(subtotal)
        grandTotal <- subtotal + tax

        OUTPUT subtotal, tax, grandTotal
        INPUT action

        IF action == "1" THEN
            REPEAT
                INPUT customerName
            UNTIL customerName != ""

            INPUT paymentAmount
            IF paymentAmount >= ROUND(grandTotal) THEN
                change <- paymentAmount - ROUND(grandTotal)
                historyTrans <- historyTrans + { code, time, customerName, cart, subtotal, tax, grandTotal, paymentAmount, change }
                cart <- []
                CALL printReceipt()
                CALL sendQueue(code)
                RETURN
            ELSE
                OUTPUT "Uang pembayaran kurang atau tidak valid!"
            ENDIF
        ELSE IF action == "2" THEN
            INPUT noDelete
            REMOVE cart[noDelete - 1]
        ELSE IF action == "3" THEN
            cart <- []
        ELSE IF action == "0" THEN
            RETURN
        ENDIF
    ENDWHILE
ENDFUNCTION

// MAIN PROGRAM
DECLARE choice : STRING

weatherBanner <- CALL getWeatherRecom()

WHILE TRUE DO
    OUTPUT weatherBanner
    OUTPUT "1. Lihat Daftar Menu & Pesan"
    OUTPUT "2. Keranjang Belanja"
    OUTPUT "3. History Transaksi"
    OUTPUT "0. Keluar"
    INPUT choice

    IF choice == "1" THEN
        CALL foodOrderMenu()
    ELSE IF choice == "2" THEN
        CALL menuCart()
    ELSE IF choice == "3" THEN
        CALL menuHistoryTrans()
    ELSE IF choice == "0" THEN
        OUTPUT "Terima kasih telah berkunjung ke Waroeng Steak & Shake Bogor!"
        BREAK
    ELSE
        OUTPUT "Pilihan tidak valid!"
    ENDIF
ENDWHILE

ENDPROGRAM
```
