
export type Category = 'Food' | 'Drink' | 'Taxi' | 'Travel' | 'Supplies' | 'Software' | 'Rent' | 'Utilities' | 'Other';

export interface Transaction {
  id: string;
  merchant: string;
  amount: number;
  taxAmount: number;
  date: string;
  category: Category;
  bankName: string;
  isBusiness: boolean;
  receiptUrl?: string;
  rawJson?: string;
}

export interface BankAccount {
  id: string;
  name: string;
  lastFour: string;
  type: 'Personal' | 'Business';
  institution: 'Chase' | 'Amex' | 'BoA' | 'Wells Fargo' | 'Digital';
}

export interface BusinessProfile {
  name: string;
  ein: string;
  industry: string;
}
