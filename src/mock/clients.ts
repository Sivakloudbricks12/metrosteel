export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  gstin: string;
  address: string;
  totalOrders: number;
  outstanding: number;
  budget?: number;
  status: "ACTIVE" | "INACTIVE";
  createdAt: string;
}

export const MOCK_CLIENTS: Client[] = [
  // {
  //   id: "CL-1001",
  //   name: "Tata Projects Ltd",
  //   email: "procurement@tataprojects.com",
  //   phone: "+91 22 6665 8282",
  //   gstin: "27AAACT2731N1Z5",
  //   address: "One Forbes, Dr. V.B. Gandhi Marg, Fort, Mumbai",
  //   totalOrders: 12,
  //   outstanding: 0,
  //   budget: 0,
  //   status: "ACTIVE",
  //   createdAt: "2024-01-15",
  // },
  // {
  //   id: "CL-1002",
  //   name: "Larsen & Toubro",
  //   email: "info@lntecc.com",
  //   phone: "+91 44 2252 6000",
  //   gstin: "33AAACL0149G1Z1",
  //   address: "L&T House, Ballard Estate, Mumbai",
  //   totalOrders: 8,
  //   outstanding: 0,
  //   budget: 0,
  //   status: "ACTIVE",
  //   createdAt: "2024-02-20",
  // },
  // {
  //   id: "CL-1003",
  //   name: "Reliance Industries",
  //   email: "contact@ril.com",
  //   phone: "+91 22 3555 5000",
  //   gstin: "27AAACR0001R1Z1",
  //   address: "Maker Chambers IV, Nariman Point, Mumbai",
  //   totalOrders: 5,
  //   outstanding: 0,
  //   budget: 0,
  //   status: "ACTIVE",
  //   createdAt: "2024-03-10",
  // }
];
