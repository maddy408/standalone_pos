const STORAGE_KEY = 'uf_bank_accounts';

const DEFAULT_ACCOUNTS = [
  {
    id: 'office_cash',
    account_name: 'Office Cash',
    bank_name: 'Cash in Hand',
    account_number: 'CASH-001',
    balance: 0,
  },
];

export function getBankAccounts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_ACCOUNTS));
      return DEFAULT_ACCOUNTS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_ACCOUNTS;
  } catch {
    return DEFAULT_ACCOUNTS;
  }
}

export function saveBankAccounts(accounts) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts));
  } catch {}
}

export function registerBankAccount({ account_name, bank_name, account_number, opening_balance }) {
  const accounts = getBankAccounts();
  const next = [
    ...accounts,
    {
      id: 'bank_' + Date.now(),
      account_name: account_name.trim(),
      bank_name: bank_name.trim(),
      account_number: account_number.trim(),
      balance: Number(opening_balance || 0),
    },
  ];
  saveBankAccounts(next);
  return next;
}

export function adjustBankAccountBalance(accountId, delta) {
  if (!accountId || !delta) return;
  const accounts = getBankAccounts();
  const next = accounts.map((acc) =>
    String(acc.id) === String(accountId)
      ? { ...acc, balance: Math.round((Number(acc.balance || 0) + Number(delta)) * 100) / 100 }
      : acc
  );
  saveBankAccounts(next);
  return next;
}
