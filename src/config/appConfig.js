export const restoApp = {
  name: "Waroeng Steak & Shake Bogor",
  taxRate: 0.1,
  getHeader: function (title) {
    return `\n=======================================================\n   ${title} - ${this.name.toUpperCase()}\n=======================================================`;
  },
  calculateTax: function (subtotal) {
    return subtotal * this.taxRate;
  },
};

export const weatherApiConfig = {
  url: "https://api.open-meteo.com/v1/forecast?latitude=-6.570324153280059&longitude=106.80472488618987&current=temperature_2m,weather_code&timezone=Asia%2FJakarta",
};
