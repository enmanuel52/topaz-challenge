export const CPF_LENGTH = 11;

export function cpfDigits(value: string): string {
  return value.replace(/\D/g, '').slice(0, CPF_LENGTH);
}

/** 05234187608 -> 052.341.876-08, formatting whatever has been typed so far. */
export function formatCpf(value: string): string {
  const digits = cpfDigits(value);
  const groups = [digits.slice(0, 3), digits.slice(3, 6), digits.slice(6, 9)].filter(Boolean);
  const check = digits.slice(9);
  return groups.join('.') + (check ? `-${check}` : '');
}

/** 052.•••.•••-08 */
export function maskCpf(value: string): string {
  const digits = cpfDigits(value);
  return `${digits.slice(0, 3)}.•••.•••-${digits.slice(9)}`;
}

function checkDigit(digits: string): number {
  const sum = [...digits].reduce((acc, d, i) => acc + Number(d) * (digits.length + 1 - i), 0);
  return ((sum * 10) % 11) % 10;
}

export function isValidCpf(value: string): boolean {
  const digits = value.replace(/\D/g, '');
  if (digits.length !== CPF_LENGTH || /^(\d)\1+$/.test(digits)) return false;
  return (
    checkDigit(digits.slice(0, 9)) === Number(digits[9]) &&
    checkDigit(digits.slice(0, 10)) === Number(digits[10])
  );
}
