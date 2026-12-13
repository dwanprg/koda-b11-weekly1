function formatRupiah(number) {
  if (typeof number !== "number" || isNaN(number)) {
    return "Rp 0";
  }
  return "Rp " + Math.round(number).toLocaleString("id-ID");
}
export default formatRupiah;
