import { User } from "@/types/auth";

export const MOCK_USERS: User[] = [
  { id: "u1", name: "Admin User", email: "admin@metrocrm.com", role: "ADMIN", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=admin" },
  { id: "u2", name: "Super User", email: "super@metrocrm.com", role: "SUPER_ADMIN", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=super" },
  { id: "u3", name: "Rahul", email: "sales@metrocrm.com", role: "SALES_MANAGER", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=sales" },
  { id: "u4", name: "Amit", email: "acc@metrocrm.com", role: "ACCOUNTANT", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=acc" },
  { id: "u5", name: "Suresh", email: "prod@metrocrm.com", role: "PRODUCTION_MANAGER", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=prod" },
  { id: "u6", name: "Vicky", email: "delivery@metrocrm.com", role: "DELIVERY_MANAGER", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=delivery" },
];

export type { User };
