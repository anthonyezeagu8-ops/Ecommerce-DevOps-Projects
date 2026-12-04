export const formatNaira = (amount = 0) =>
  new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(amount);

export const formatDate = (date) =>
  new Intl.DateTimeFormat('en-NG', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(date));

export const truncate = (text = '', length = 100) =>
  text.length > length ? `${text.slice(0, length).trimEnd()}…` : text;
