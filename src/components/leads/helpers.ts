export interface FormErrors {
  companyName?: string;
  individualName?: string;
  contactPerson?: string;
  email?: string;
  phone?: string;
  panNumber?: string;
  gstNumber?: string;
  accountName?: string;
  accountNumber?: string;
  bankName?: string;
  ifscCode?: string;
  assignedTo?: string;
}

/**
 * Checks if the given date string or Date object corresponds to today.
 */
export const isToday = (date: string | Date): boolean => {
  const d = typeof date === "string" ? new Date(date) : date;
  const today = new Date();
  return (
    d.getFullYear() === today.getFullYear() &&
    d.getMonth() === today.getMonth() &&
    d.getDate() === today.getDate()
  );
};

/**
 * Simple validation for a Lead object. Returns a map of field errors.
 * Only checks for presence of required fields based on lead type.
 */
export const validateLeadForm = (lead: Partial<import("@/mock/leads").Lead>): FormErrors => {
  const errors: FormErrors = {};
  if (lead.type === "ORGANISATION") {
    if (!lead.companyName?.trim()) errors.companyName = "Company name is required";
  } else {
    if (!lead.individualName?.trim()) errors.individualName = "Name is required";
  }
  if (!lead.contactPerson?.trim()) errors.contactPerson = "Contact person is required";
  if (!lead.email?.match(/^[^@\s]+@[^@\s]+\.[^@\s]+$/)) errors.email = "Valid email required";
  if (!lead.phone?.trim()) errors.phone = "Phone is required";
  // Additional optional validations can be added here
  return errors;
};