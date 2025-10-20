export interface Order {
  id: string;
  projectName: string;
  customerName: string;
  customerAvatar: string;
  date: string;
  total: number;
  status: 'Pending' | 'Shipped' | 'Delivered' | 'Cancelled';
}

export const sampleOrders: Order[] = [
  {
    id: 'ORD-2024-001',
    projectName: 'TechCorp Website Redesign',
    customerName: 'Liam Johnson',
    customerAvatar: 'https://i.pravatar.cc/150?u=liamjohnson',
    date: '2024-07-20',
    total: 2498.00,
    status: 'Delivered',
  },
  {
    id: 'ORD-2024-002',
    projectName: 'E-commerce Platform',
    customerName: 'Olivia Smith',
    customerAvatar: 'https://i.pravatar.cc/150?u=oliviasmith',
    date: '2024-07-19',
    total: 799.00,
    status: 'Shipped',
  },
  {
    id: 'ORD-2024-003',
    projectName: 'TechCorp Website Redesign',
    customerName: 'Noah Williams',
    customerAvatar: 'https://i.pravatar.cc/150?u=noahwilliams',
    date: '2024-07-19',
    total: 349.50,
    status: 'Pending',
  },
  {
    id: 'ORD-2024-004',
    projectName: 'Downtown Office Revamp',
    customerName: 'Emma Brown',
    customerAvatar: 'https://i.pravatar.cc/150?u=emmabrown',
    date: '2024-07-18',
    total: 5499.99,
    status: 'Delivered',
  },
  {
    id: 'ORD-2024-005',
    projectName: 'E-commerce Platform',
    customerName: 'James Jones',
    customerAvatar: 'https://i.pravatar.cc/150?u=jamesjones',
    date: '2024-07-17',
    total: 129.00,
    status: 'Cancelled',
  },
  {
    id: 'ORD-2024-006',
    projectName: 'TechCorp Website Redesign',
    customerName: 'Ava Garcia',
    customerAvatar: 'https://i.pravatar.cc/150?u=avagarcia',
    date: '2024-07-16',
    total: 1899.00,
    status: 'Shipped',
  },
  {
    id: 'ORD-2024-007',
    projectName: 'Mobile App for StartUp',
    customerName: 'William Miller',
    customerAvatar: 'https://i.pravatar.cc/150?u=williammiller',
    date: '2024-07-15',
    total: 450.00,
    status: 'Delivered',
  },
    {
    id: 'ORD-2024-008',
    projectName: 'Downtown Office Revamp',
    customerName: 'Sophia Davis',
    customerAvatar: 'https://i.pravatar.cc/150?u=sophiadavis',
    date: '2024-07-14',
    total: 350.00,
    status: 'Delivered',
  },
  {
    id: 'ORD-2024-009',
    projectName: 'TechCorp Website Redesign',
    customerName: 'Michael Rodriguez',
    customerAvatar: 'https://i.pravatar.cc/150?u=michaelrodriguez',
    date: '2024-07-13',
    total: 999.00,
    status: 'Pending',
  },
  {
    id: 'ORD-2024-010',
    projectName: 'E-commerce Platform',
    customerName: 'Isabella Martinez',
    customerAvatar: 'https://i.pravatar.cc/150?u=isabellamartinez',
    date: '2024-07-12',
    total: 650.00,
    status: 'Shipped',
  },
  {
    id: 'ORD-2024-011',
    projectName: 'Mobile App for StartUp',
    customerName: 'Ethan Hernandez',
    customerAvatar: 'https://i.pravatar.cc/150?u=ethanhernandez',
    date: '2024-07-11',
    total: 2199.00,
    status: 'Delivered',
  },
  {
    id: 'ORD-2024-012',
    projectName: 'TechCorp Website Redesign',
    customerName: 'Mia Lopez',
    customerAvatar: 'https://i.pravatar.cc/150?u=mialopez',
    date: '2024-07-10',
    total: 299.00,
    status: 'Cancelled',
  },
];