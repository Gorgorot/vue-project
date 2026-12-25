export function isCallId(value: unknown): value is string {
  return typeof value === 'string' && /^[A-HJ-NP-Z2-9]{4}(-[A-HJ-NP-Z2-9]{4}){2}$/.test(value);
}

export function formatCallId(value: string): string {
  const code = value.replace(/[\s-]/g, '').toUpperCase();

  if (code.length !== 12) {
    return code;
  }

  return [code.slice(0, 4), code.slice(4, 8), code.slice(8)].join('-');
}
