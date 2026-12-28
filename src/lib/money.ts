/** 28000 -> "28.000" */
export const rupiah = (amount: number | string) =>
  String(amount).replace(/\B(?=(\d{3})+$)/g, ".");
