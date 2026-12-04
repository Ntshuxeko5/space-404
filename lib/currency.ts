const zarFormatter = new Intl.NumberFormat('en-ZA', {
  style: 'currency',
  currency: 'ZAR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatZar(amount: number) {
  return zarFormatter.format(Number.isFinite(amount) ? amount : 0);
}
