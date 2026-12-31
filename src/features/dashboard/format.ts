/** "₹18,10,095" */
export const rupees = (amount: number) =>
  `₹${Math.round(amount).toLocaleString('en-IN')}`;

/** A whole number for a card, or a dash while it is not known yet. */
export const countText = (value: number | undefined) =>
  value === undefined ? '–' : String(Math.round(value));

export const plural = (count: number, word: string) =>
  `${count} ${word}${count === 1 ? '' : 's'}`;
