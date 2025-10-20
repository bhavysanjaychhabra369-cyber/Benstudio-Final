export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  price: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  clientName: string;
  status: 'Draft' | 'Sent' | 'Paid' | 'Overdue';
  lineItems: LineItem[];
  taxRate: number; // as a percentage, e.g., 8 for 8%
}

export const sampleInvoices: Invoice[] = [
  {
    id: 'inv-001',
    invoiceNumber: '2024-001',
    issueDate: '2024-07-01',
    dueDate: '2024-07-31',
    clientName: 'TechCorp Inc.',
    status: 'Paid',
    taxRate: 8,
    lineItems: [
      { id: 'li-1', description: 'Phase 1: Discovery & Design', quantity: 1, price: 15000 },
      { id: 'li-2', description: 'Stock Photography License', quantity: 1, price: 500 },
    ],
  },
  {
    id: 'inv-002',
    invoiceNumber: '2024-002',
    issueDate: '2024-07-15',
    dueDate: '2024-08-15',
    clientName: 'TechCorp Inc.',
    status: 'Sent',
    taxRate: 8,
    lineItems: [
      { id: 'li-3', description: 'Phase 2: Development', quantity: 1, price: 25000 },
      { id: 'li-4', description: 'Eames Lounge Chair', quantity: 2, price: 1499 },
    ],
  },
   {
    id: 'inv-003',
    invoiceNumber: '2024-003',
    issueDate: '2024-07-20',
    dueDate: '2024-08-20',
    clientName: 'TechCorp Inc.',
    status: 'Draft',
    taxRate: 8.5,
    lineItems: [
      { id: 'li-5', description: 'Velvet Green Sofa', quantity: 1, price: 2199 },
      { id: 'li-6', description: 'Arc Floor Lamp', quantity: 3, price: 349 },
      { id: 'li-7', description: 'Design Consultation Hours', quantity: 10, price: 150 },
    ],
  },
];