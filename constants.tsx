
import React from 'react';
import { Lead, Order, Ticket, Employee, LeaveRequest, PayrollRecord, JobOpening, Candidate } from './types';

export const COLORS = {
  primary: '#004a2d',
  secondary: '#f7c04b',
  accent: '#10b981',
  bg: '#f8fafc'
};

const NOW = Date.now();

export const MOCK_LEADS: Lead[] = [
  { 
    id: 'L-001', 
    name: 'Ananya Sharma', 
    phone: '+91 98765 43210', 
    email: 'ananya@example.com', 
    source: 'Instagram', 
    city: 'Mumbai',
    coordinates: { lat: 19.0760, lng: 72.8777 },
    status: 'Interested', 
    priority: 'Hot',
    assignedTo: 'Rajesh Kumar', 
    date: new Date(NOW - 3600000 * 5).toISOString(),
    createdAt: NOW - 3600000 * 5,
    nextFollowUp: '2023-10-30',
    interactions: [
      { id: 'i1', type: 'Call', content: 'Inquired about organic cotton range.', timestamp: '2023-10-25 10:00', performedBy: 'Rajesh Kumar' }
    ]
  },
  { 
    id: 'L-002', 
    name: 'Priya Verma', 
    phone: '+91 88888 77777', 
    email: 'priya.v@gmail.com', 
    source: 'Google Ads', 
    city: 'Delhi',
    coordinates: { lat: 28.6139, lng: 77.2090 },
    status: 'New', 
    priority: 'Hot',
    assignedTo: 'Unassigned', 
    date: new Date(NOW - 3600000 * 3).toISOString(), // 3 hours ago (Escalation Trigger)
    createdAt: NOW - 3600000 * 3,
    interactions: []
  },
  { 
    id: 'L-003', 
    name: 'Meera Nair', 
    phone: '+91 77777 66666', 
    email: 'meera.nair@yahoo.com', 
    source: 'Referral', 
    city: 'Bangalore',
    coordinates: { lat: 12.9716, lng: 77.5946 },
    status: 'New', 
    priority: 'Warm',
    assignedTo: 'Unassigned', 
    date: new Date(NOW - 3000000).toISOString(), // Fresh lead
    createdAt: NOW - 3000000,
    interactions: []
  }
];

export const MOCK_ORDERS: Order[] = [
  { id: 'ORD-101', customer: 'Sita Gupta', product: 'Femi9 290mm Large', amount: 198, status: 'Delivered', date: '2023-10-20' }
];

export const MOCK_TICKETS: Ticket[] = [
  { id: 'TKT-001', subject: 'Product leakage issue', customer: 'Sita Gupta', priority: 'High', status: 'Open', assignedTo: 'Amit Patel' }
];

export const MOCK_EMPLOYEES: Employee[] = [
  { 
    id: 'EMP-01', name: 'Rajesh Kumar', email: 'rajesh@femi9.in', phone: '+91 90000 00001', role: 'Sales Executive', department: 'Sales', status: 'Active', joiningDate: '2022-01-15', salary: 45000, performanceScore: 88,
    metrics: { conversionRate: 75, currentLeadCount: 12, location: { lat: 19.0760, lng: 72.8777 }, avgResponseTime: 1.5 } 
  },
  { 
    id: 'EMP-02', name: 'Sneha Mishra', email: 'sneha@femi9.in', phone: '+91 90000 00002', role: 'Sales Head', department: 'Sales', status: 'Active', joiningDate: '2021-06-20', salary: 85000, performanceScore: 94,
    metrics: { conversionRate: 92, currentLeadCount: 4, location: { lat: 28.6139, lng: 77.2090 }, avgResponseTime: 0.8 } 
  },
  { 
    id: 'EMP-03', name: 'Amit Patel', email: 'amit@femi9.in', phone: '+91 90000 00003', role: 'Support Agent', department: 'Customer Success', status: 'Active', joiningDate: '2022-03-10', salary: 40000, performanceScore: 72,
    metrics: { conversionRate: 40, currentLeadCount: 30, location: { lat: 13.0827, lng: 80.2707 }, avgResponseTime: 4.2 } 
  },
  { id: 'EMP-04', name: 'Kavita Iyer', email: 'kavita@femi9.in', phone: '+91 90000 00004', role: 'HR Manager', department: 'HR', status: 'Active', joiningDate: '2020-11-05', salary: 70000, performanceScore: 91 }
];

export const MOCK_LEAVES: LeaveRequest[] = [
  { id: 'LV-001', employeeId: 'EMP-01', employeeName: 'Rajesh Kumar', type: 'Sick', startDate: '2023-11-10', endDate: '2023-11-11', status: 'Pending', reason: 'Viral Fever', appliedDate: '2023-11-08' },
  { id: 'LV-002', employeeId: 'EMP-03', employeeName: 'Amit Patel', type: 'Casual', startDate: '2023-11-15', endDate: '2023-11-16', status: 'Approved', reason: 'Family function', appliedDate: '2023-11-05' }
];

export const MOCK_PAYROLL: PayrollRecord[] = [
  { id: 'PR-001', employeeId: 'EMP-01', employeeName: 'Rajesh Kumar', month: 'October 2023', baseSalary: 45000, bonus: 5000, deductions: 2000, netPay: 48000, status: 'Paid' },
  { id: 'PR-002', employeeId: 'EMP-02', employeeName: 'Sneha Mishra', month: 'October 2023', baseSalary: 85000, bonus: 10000, deductions: 5000, netPay: 90000, status: 'Paid' }
];

export const MOCK_JOBS: JobOpening[] = [
  { id: 'JOB-001', title: 'Content Strategist', department: 'Marketing', type: 'Full-time', postedDate: '2023-10-20', applicants: 24, status: 'Open', description: 'Create engaging content for period wellness.' },
  { id: 'JOB-002', title: 'Quality Analyst', department: 'Production', type: 'Full-time', postedDate: '2023-10-25', applicants: 12, status: 'Open', description: 'Maintain highest hygiene standards.' }
];

export const MOCK_CANDIDATES: Candidate[] = [
  { id: 'CAN-01', jobId: 'JOB-001', name: 'Riya Sen', email: 'riya@gmail.com', phone: '98220 12345', status: 'Screening' },
  { id: 'CAN-02', jobId: 'JOB-001', name: 'Sohan Das', email: 'sohan@gmail.com', phone: '98220 54321', status: 'Interview' },
];
