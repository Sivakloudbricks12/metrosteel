export type LeadStatus = "NEW" | "CONTACTED" | "QUOTATION_SENT" | "NEGOTIATION" | "WON" | "LOST";
export type LeadType = "ORGANISATION" | "INDIVIDUAL";

export interface BankDetails {
  accountName: string;
  accountNumber: string;
  bankName: string;
  ifscCode: string;
}

export interface FollowUp {
  id: string;
  dateTime: string;
  status: string;
  remarks: string;
  reason?: string;
  priority?: "High" | "Medium" | "Low";
  createdBy?: string;
  nextAction?: string;
  notes?: string;
}

export interface Lead {
  id: string;
  type: LeadType;
  companyName?: string; // For Organisation
  individualName?: string; // For Individual
  contactPerson: string;
  email: string;
  phone: string;
  status: LeadStatus;
  value: number;
  source: string;
  assignedTo: string;
  lastFollowUp: string;
  createdAt: string;
  gstNumber?: string;
  panNumber: string;
  address: string;
  bankDetails: BankDetails;
  originalQuoteValue?: number;
  lostReason?: string;
  remarks?: string;
  followUps?: FollowUp[];
}

export const MOCK_LEADS: Lead[] = [
  // {
  //   id: "LD-1001",
  //   type: "ORGANISATION",
  //   companyName: "Tata Projects Ltd",
  //   contactPerson: "Sanjay Verma",
  //   email: "sanjay@tataprojects.com",
  //   phone: "+91 98765 43210",
  //   status: "NEW",
  //   value: 1250000,
  //   source: "Reference",
  //   assignedTo: "Rahul Sharma",
  //   lastFollowUp: "2026-05-12T10:00:00Z",
  //   createdAt: "2026-05-01T09:00:00Z",
  //   gstNumber: "27AAACT2731N1Z5",
  //   panNumber: "AAACT2731N",
  //   address: "One Forbes, Dr. V.B. Gandhi Marg, Fort, Mumbai",
  //   bankDetails: {
  //     accountName: "Tata Projects Limited",
  //     accountNumber: "50200012345678",
  //     bankName: "HDFC Bank",
  //     ifscCode: "HDFC0000001"
  //   }
  // },

  // {
  //   id: "LD-1003",
  //   type: "INDIVIDUAL",
  //   individualName: "Rajesh Kumar",
  //   contactPerson: "Rajesh Kumar",
  //   email: "rajesh.k@gmail.com",
  //   phone: "+91 98765 43212",
  //   status: "NEW",
  //   value: 85000,
  //   source: "Cold Call",
  //   assignedTo: "Priya Singh",
  //   lastFollowUp: "2026-05-14T09:00:00Z",
  //   createdAt: "2026-05-13T16:45:00Z",
  //   panNumber: "BPRPK1234F",
  //   address: "B-402, Green Valley Apartments, Pune",
  //   bankDetails: {
  //     accountName: "Rajesh Kumar",
  //     accountNumber: "30123456789",
  //     bankName: "SBI",
  //     ifscCode: "SBIN0001234"
  //   }
  
];
