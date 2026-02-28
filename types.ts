
export type Role = 'Super Admin' | 'Sales Head' | 'Sales Executive' | 'Support Executive' | 'HR Manager' | 'Accounts Manager' | 'Distributor' | 'Customer';

export type LeadPriority = 'Hot' | 'Warm' | 'Cold';

export interface LeadInteraction {
  id: string;
  type: 'Call' | 'Email' | 'Note' | 'Meeting' | 'Status Change' | 'Reminder';
  content: string;
  callToAction?: string;
  timestamp: string;
  performedBy: string;
  scheduledDate?: string; // For Reminders
}

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email: string;
  source: string;
  city: string;
  coordinates?: { lat: number; lng: number };
  status: 'New' | 'Contacted' | 'Interested' | 'Converted' | 'Lost';
  priority: LeadPriority;
  assignedTo: string;
  date: string;
  createdAt: number; // Unix timestamp for escalation tracking
  nextFollowUp?: string;
  interactions: LeadInteraction[];
  isEscalated?: boolean;
}

export interface Order {
  id: string;
  customer: string;
  product: string;
  amount: number;
  status: 'Pending' | 'Confirmed' | 'Shipped' | 'Delivered' | 'Returned';
  date: string;
}

export interface Ticket {
  id: string;
  subject: string;
  customer: string;
  priority: 'Low' | 'Medium' | 'High';
  status: 'Open' | 'Resolved' | 'Closed';
  assignedTo: string;
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  department: string;
  status: 'Active' | 'On Leave' | 'Resigned';
  joiningDate: string;
  salary: number;
  performanceScore: number;
  metrics?: {
    conversionRate: number;
    currentLeadCount: number;
    location: { lat: number; lng: number };
    avgResponseTime: number; // in hours
  };
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  type: 'Sick' | 'Casual' | 'Paid' | 'Unpaid';
  startDate: string;
  endDate: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  reason: string;
  appliedDate: string;
}

export interface PayrollRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  month: string;
  baseSalary: number;
  bonus: number;
  deductions: number;
  netPay: number;
  status: 'Paid' | 'Processing' | 'On Hold';
}

export interface JobOpening {
  id: string;
  title: string;
  department: string;
  type: 'Full-time' | 'Part-time' | 'Contract';
  postedDate: string;
  applicants: number;
  status: 'Open' | 'Closed';
  description: string;
}

export interface Candidate {
  id: string;
  jobId: string;
  name: string;
  email: string;
  phone: string;
  status: 'Applied' | 'Screening' | 'Interview' | 'Offered' | 'Rejected';
  resumeUrl?: string;
}
