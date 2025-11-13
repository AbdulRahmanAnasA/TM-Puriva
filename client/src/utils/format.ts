export const formatCurrency = (value: number, currency: string = "USD") =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency
  }).format(value);

export const truncate = (text: string, length = 140) =>
  text.length > length ? `${text.substring(0, length)}...` : text;
