/** Smallest first payment without the MD's approval: 70% of the total, rounded up to the kobo. */
export const minimumFirstPayment = (total: number) => Math.ceil((Math.round(total * 100) * 7) / 10) / 100;
