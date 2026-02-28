import React, { useState, useEffect, useMemo, useRef } from "react";
import Sidebar from "./components/Sidebar";
import DashboardOverview from "./components/DashboardOverview";
import AIInnovationLab from "./pages/AIInnovationLab";
import {
  MOCK_LEADS as INITIAL_MOCK_LEADS,
  MOCK_ORDERS as INITIAL_ORDERS,
  MOCK_TICKETS as INITIAL_TICKETS,
  MOCK_EMPLOYEES as INITIAL_EMPLOYEES,
  MOCK_LEAVES as INITIAL_LEAVES,
  MOCK_PAYROLL as INITIAL_PAYROLL,
  MOCK_JOBS as INITIAL_JOBS,
  MOCK_CANDIDATES,
  COLORS,
} from "./constants";
import {
  Lead,
  LeadInteraction,
  LeadPriority,
  Employee,
  LeaveRequest,
  PayrollRecord,
  JobOpening,
  Candidate,
  Ticket,
  Order,
} from "./types";
import {
  Search,
  Bell,
  UserCircle2,
  MessageSquare,
  Plus,
  Filter,
  Download,
  Sparkles,
  ChevronRight,
  Phone,
  Mail,
  Clock,
  MapPin,
  User,
  Calendar,
  Trash2,
  Send,
  AlertCircle,
  CheckCircle2,
  MoreVertical,
  X,
  Loader2,
  Zap,
  Award,
  Target,
  Flag,
  ArrowRightCircle,
  Briefcase,
  Wallet,
  ClipboardList,
  Users as UsersIcon,
  ChevronDown,
  FileText,
  TrendingUp,
  Star,
  ShieldCheck,
  HeartPulse,
  ArrowUpDown,
  ChevronUp,
  Gauge,
  Receipt,
  UserPlus,
  FileDown,
  ShoppingBag,
  Truck,
  Package,
  CreditCard,
  Activity,
  ShieldAlert,
  Wifi,
  Ticket as TicketIcon,
  PhoneCall,
  PhoneOff,
  MicOff,
  Volume2,
  BellRing,
} from "lucide-react";
import { geminiService } from "./services/gemini";

const App: React.FC = () => {
  // Navigation State
  const [activeTab, setActiveTab] = useState("dashboard");
  const [showChat, setShowChat] = useState(false);
  const [hrmsSubTab, setHrmsSubTab] = useState<
    "directory" | "leaves" | "payroll" | "recruitment"
  >("directory");

  // Data State
  const [leads, setLeads] = useState<Lead[]>(INITIAL_MOCK_LEADS);
  const [employees, setEmployees] = useState<Employee[]>(INITIAL_EMPLOYEES);
  const [tickets, setTickets] = useState<Ticket[]>(INITIAL_TICKETS);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [leaves, setLeaves] = useState<LeaveRequest[]>(INITIAL_LEAVES);
  const [jobs, setJobs] = useState<JobOpening[]>(INITIAL_JOBS);
  const [payroll, setPayroll] = useState<PayrollRecord[]>(INITIAL_PAYROLL);

  // UI Selection State
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(
    null,
  );
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);

  // Call State
  const [activeCallLead, setActiveCallLead] = useState<Lead | null>(null);
  const [isSummarizing, setIsSummarizing] = useState(false);

  // Notifications
  const [notifications, setNotifications] = useState<
    { id: number; message: string }[]
  >([]);

  // Modal Visibility State
  const [modals, setModals] = useState({
    lead: false,
    employee: false,
    ticket: false,
    job: false,
    leave: false,
  });

  // Filters & Sorting
  const [empSearch, setEmpSearch] = useState("");
  const [empSort, setEmpSort] = useState<{
    key: keyof Employee;
    direction: "asc" | "desc";
  }>({ key: "name", direction: "asc" });

  // --- BUSINESS LOGIC: AUTO-ESCALATION ---
  useEffect(() => {
    const checkEscalations = () => {
      const now = Date.now();
      const ESCALATION_PERIOD = 2 * 3600000;

      setLeads((prevLeads) => {
        let changed = false;
        const nextLeads = prevLeads.map((lead) => {
          if (
            lead.assignedTo === "Unassigned" &&
            now - lead.createdAt > ESCALATION_PERIOD &&
            !lead.isEscalated
          ) {
            changed = true;
            return {
              ...lead,
              isEscalated: true,
              assignedTo: "Sneha Mishra (Sales Head)",
              interactions: [
                {
                  id: `esc-${now}`,
                  type: "Status Change",
                  content: `CRITICAL ALERT: Lead auto-escalated to Sales Head after 2 hours of inactivity.`,
                  timestamp: new Date().toLocaleString(),
                  performedBy: "System Engine",
                },
                ...lead.interactions,
              ],
            };
          }
          return lead;
        });
        return changed ? nextLeads : prevLeads;
      });
    };

    const interval = setInterval(checkEscalations, 60000);
    return () => clearInterval(interval);
  }, []);

  // --- SIMULATION: AUTO LEAD INGESTION ---
  useEffect(() => {
    const names = [
      "Siddharth Malhotra",
      "Kiara Advani",
      "Ranveer Singh",
      "Deepika Padukone",
      "Kartik Aaryan",
      "Sara Ali Khan",
    ];
    const sources = [
      "Instagram",
      "Facebook",
      "Google Ads",
      "Direct Web",
      "WhatsApp",
    ];
    const cities = ["Pune", "Hyderabad", "Kolkata", "Ahmedabad", "Surat"];

    const ingestLead = () => {
      const randomName = names[Math.floor(Math.random() * names.length)];
      const randomSource = sources[Math.floor(Math.random() * sources.length)];
      const randomCity = cities[Math.floor(Math.random() * cities.length)];
      const priority: LeadPriority =
        Math.random() > 0.7 ? "Hot" : Math.random() > 0.4 ? "Warm" : "Cold";

      const newLead: Lead = {
        id: `API-${Math.random().toString(36).substr(2, 5).toUpperCase()}`,
        name: randomName,
        phone: `+91 ${Math.floor(1000000000 + Math.random() * 9000000000)}`,
        email: `${randomName.toLowerCase().replace(" ", ".")}@external.com`,
        source: randomSource,
        city: randomCity,
        status: "New",
        priority: priority,
        assignedTo: "Unassigned",
        date: new Date().toISOString(),
        createdAt: Date.now(),
        nextFollowUp: calculateFollowUp(priority, randomSource),
        interactions: [],
      };

      setLeads((prev) => [newLead, ...prev]);
      addNotification(
        `New Lead Ingested via API: ${randomName} (${randomSource})`,
      );
    };

    const interval = setInterval(() => {
      if (Math.random() > 0.5) ingestLead();
    }, 45000);

    return () => clearInterval(interval);
  }, []);

  const addNotification = (message: string) => {
    const id = Date.now();
    setNotifications((prev) => [{ id, message }, ...prev].slice(0, 5));
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, 5000);
  };

  // --- CUSTOM FOLLOW-UP INTERVAL LOGIC ---
  const calculateFollowUp = (
    priority: LeadPriority,
    source: string,
  ): string => {
    const date = new Date();
    let daysToAdd = 3;
    if (priority === "Hot") daysToAdd = 1;
    else if (priority === "Warm") daysToAdd = 2;
    if (
      source === "Instagram" ||
      source === "Facebook" ||
      source === "WhatsApp"
    ) {
      daysToAdd = Math.max(1, daysToAdd - 1);
    }
    date.setDate(date.getDate() + daysToAdd);
    return date.toISOString().split("T")[0];
  };

  // --- HANDLERS ---
  const handleAddLead = (e: any) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const priority = formData.get("priority") as LeadPriority;
    const source = formData.get("source") as string;
    const newLead: Lead = {
      id: `L-${Date.now().toString().slice(-3)}`,
      name: formData.get("name") as string,
      phone: formData.get("phone") as string,
      email: formData.get("email") as string,
      source: source,
      city: formData.get("city") as string,
      status: "New",
      priority: priority,
      assignedTo: "Unassigned",
      date: new Date().toISOString(),
      createdAt: Date.now(),
      nextFollowUp: calculateFollowUp(priority, source),
      interactions: [],
    };
    setLeads([newLead, ...leads]);
    setModals({ ...modals, lead: false });
  };

  const handleOnboardEmployee = (e: any) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const newEmp: Employee = {
      id: `EMP-${employees.length + 100}`,
      name: formData.get("name") as string,
      email: formData.get("email") as string,
      phone: formData.get("phone") as string,
      role: formData.get("role") as string,
      department: formData.get("department") as string,
      status: "Active",
      joiningDate: new Date().toLocaleDateString(),
      salary: Number(formData.get("salary")),
      performanceScore: 100,
      metrics: {
        conversionRate: 0,
        currentLeadCount: 0,
        location: { lat: 19, lng: 72 },
        avgResponseTime: 0,
      },
    };
    setEmployees([newEmp, ...employees]);
    setModals({ ...modals, employee: false });
  };

  const handleAddTicket = (e: any) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const newTicket: Ticket = {
      id: `TKT-${tickets.length + 1}`,
      subject: formData.get("subject") as string,
      customer: formData.get("customer") as string,
      priority: formData.get("priority") as any,
      status: "Open",
      assignedTo: "Unassigned",
    };
    setTickets([newTicket, ...tickets]);
    setModals({ ...modals, ticket: false });
  };

  const handleApplyLeave = (e: any) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const emp = employees.find((ev) => ev.id === formData.get("empId"));
    const newLeave: LeaveRequest = {
      id: `LV-${Date.now().toString().slice(-4)}`,
      employeeId: emp?.id || "?",
      employeeName: emp?.name || "Unknown",
      type: formData.get("type") as any,
      startDate: formData.get("start") as string,
      endDate: formData.get("end") as string,
      status: "Pending",
      reason: formData.get("reason") as string,
      appliedDate: new Date().toLocaleDateString(),
    };
    setLeaves([newLeave, ...leaves]);
    setModals({ ...modals, leave: false });
  };

  const handleProcessPayroll = () => {
    const updated = payroll.map((p) => ({ ...p, status: "Paid" as const }));
    setPayroll(updated);
    alert("Bulk payroll processing for this cycle initiated.");
  };

  const downloadResume = (name: string) => {
    alert(`Downloading Dossier: Resume_${name.replace(" ", "_")}.pdf`);
  };

  const filteredEmployees = useMemo(() => {
    let result = [...employees];
    if (empSearch) {
      const lower = empSearch.toLowerCase();
      result = result.filter(
        (e) =>
          e.name.toLowerCase().includes(lower) ||
          e.email.toLowerCase().includes(lower) ||
          e.role.toLowerCase().includes(lower),
      );
    }
    result.sort((a, b) => {
      const valA = a[empSort.key];
      const valB = b[empSort.key];
      if (valA === undefined || valB === undefined) return 0;
      if (valA < valB) return empSort.direction === "asc" ? -1 : 1;
      return empSort.direction === "asc" ? 1 : -1;
    });
    return result;
  }, [employees, empSearch, empSort]);

  const toggleSort = (key: keyof Employee) => {
    setEmpSort((prev) => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc",
    }));
  };

  const handleEndCall = async (duration: number) => {
    if (!activeCallLead) return;

    setIsSummarizing(true);
    addNotification("Generating AI Call Summary...");

    try {
      // Call real Gemini API for summary
      const aiSummary = await geminiService.generateCallSummary(
        activeCallLead,
        duration,
      );

      const newInteraction: LeadInteraction = {
        id: `call-${Date.now()}`,
        type: "Call",
        content: `AI SUMMARY (Duration: ${duration}s): ${aiSummary}`,
        timestamp: new Date().toLocaleString(),
        performedBy: "Admin User",
      };

      const updatedLead = {
        ...activeCallLead,
        interactions: [newInteraction, ...activeCallLead.interactions],
      };

      setLeads((prevLeads) =>
        prevLeads.map((l) => (l.id === updatedLead.id ? updatedLead : l)),
      );
      if (selectedLead?.id === updatedLead.id) setSelectedLead(updatedLead);

      addNotification("Call Summary Logged Automatically.");
    } catch (error) {
      console.error("AI Summarization failed", error);
      addNotification("AI Summary failed. Manual log required.");
    } finally {
      setIsSummarizing(false);
      setActiveCallLead(null);
    }
  };

  return (
    <div className="flex h-screen bg-[#f8fafc] overflow-hidden">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* GLOBAL TOAST NOTIFICATIONS */}
      <div className="fixed top-20 right-8 z-[200] flex flex-col gap-4">
        {notifications.map((n) => (
          <div
            key={n.id}
            className="bg-[#004a2d] text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-4 animate-in slide-in-from-right duration-300 border border-white/20"
          >
            <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
              <Wifi size={16} className="animate-pulse" />
            </div>
            <p className="text-sm font-bold">{n.message}</p>
          </div>
        ))}
      </div>

      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-gray-100 px-8 flex items-center justify-between z-10 shadow-sm">
          <div className="relative w-96 max-full">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              size={18}
            />
            <input
              type="text"
              placeholder="Omni-search Femi9 ecosystem..."
              className="w-full bg-gray-50 border-none rounded-xl py-2 pl-10 pr-4 focus:ring-2 focus:ring-[#004a2d] outline-none transition-all"
            />
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-100">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-700">
                API Pipeline Active
              </span>
            </div>
            <button className="text-gray-500 hover:text-[#004a2d] transition-colors relative">
              <Bell size={22} />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-rose-500 rounded-full border-2 border-white"></span>
            </button>
            <div className="h-8 w-px bg-gray-200"></div>
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold leading-tight">Admin User</p>
                <p className="text-xs text-gray-500 font-black uppercase opacity-40">
                  System Architect
                </p>
              </div>
              <UserCircle2
                size={32}
                className="text-gray-400 cursor-pointer hover:text-[#004a2d] transition-colors"
              />
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar relative">
          {activeTab === "dashboard" && <DashboardOverview />}
          {activeTab === "ai-studio" && <AIInnovationLab />}

          {/* LEADS SECTION */}
          {activeTab === "leads" && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h2 className="text-3xl font-black text-[#004a2d]">
                    Omni-Channel Lead Hub
                  </h2>
                  <p className="text-sm text-gray-500">
                    Live API ingestion from Instagram, FB, WhatsApp, and Web
                    portals.
                  </p>
                </div>
                <div className="flex gap-4">
                  <div className="flex flex-col items-end mr-4">
                    <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest">
                      Active Intake
                    </p>
                    <div className="flex gap-1 mt-1">
                      {["INSTA", "FB", "WA", "WEB"].map((c) => (
                        <span
                          key={c}
                          className="bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded text-[8px] font-black"
                        >
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button
                    onClick={() => setModals({ ...modals, lead: true })}
                    className="flex items-center gap-2 px-6 py-3 bg-[#004a2d] text-white rounded-2xl font-black text-sm shadow-xl hover:scale-105 active:scale-95 transition-all"
                  >
                    <Plus size={18} /> Manual Entry
                  </button>
                </div>
              </div>

              {leads.some((l) => l.isEscalated) && (
                <div className="bg-rose-50 border border-rose-100 p-5 rounded-[1.5rem] flex items-center justify-between animate-pulse">
                  <div className="flex items-center gap-4 text-rose-800">
                    <AlertCircle size={24} className="text-rose-600" />
                    <div>
                      <p className="text-sm font-black uppercase">
                        Escalation Triggered
                      </p>
                      <p className="text-xs opacity-80">
                        {leads.filter((l) => l.isEscalated).length} unhandled
                        incoming nodes (&gt; 2 hours). Assigned to Head Office.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="bg-white rounded-[2rem] border border-gray-100 shadow-xl overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-gray-50/50 border-b border-gray-100">
                    <tr>
                      <th className="p-6 text-[10px] font-black uppercase text-gray-400 tracking-[0.2em]">
                        Incoming Node
                      </th>
                      <th className="p-6 text-[10px] font-black uppercase text-gray-400 tracking-[0.2em]">
                        Intake Channel
                      </th>
                      <th className="p-6 text-[10px] font-black uppercase text-gray-400 tracking-[0.2em]">
                        Owner
                      </th>
                      <th className="p-6 text-[10px] font-black uppercase text-gray-400 tracking-[0.2em]">
                        Goal Date
                      </th>
                      <th className="p-6 text-[10px] font-black uppercase text-gray-400 tracking-[0.2em]">
                        State
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {leads.map((lead) => (
                      <tr
                        key={lead.id}
                        onClick={() => setSelectedLead(lead)}
                        className={`group hover:bg-emerald-50/20 transition-all cursor-pointer ${lead.isEscalated ? "bg-rose-50/10" : ""}`}
                      >
                        <td className="p-6">
                          <div className="flex items-center gap-4">
                            <div
                              className={`w-12 h-12 bg-gray-100 rounded-2xl flex items-center justify-center font-black text-lg text-gray-300 group-hover:bg-[#004a2d] group-hover:text-white transition-all shadow-sm ${lead.id.startsWith("API") ? "border-2 border-emerald-100" : ""}`}
                            >
                              {lead.name.charAt(0)}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <p className="text-sm font-black text-gray-900">
                                  {lead.name}
                                </p>
                                {lead.id.startsWith("API") && (
                                  <span className="text-[8px] bg-emerald-500 text-white px-1.5 py-0.5 rounded-full font-black animate-pulse uppercase">
                                    Live API
                                  </span>
                                )}
                              </div>
                              <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">
                                {lead.city} • {lead.id}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="p-6">
                          <div className="flex flex-col gap-1">
                            <span
                              className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border w-fit ${
                                lead.priority === "Hot"
                                  ? "bg-rose-100 text-rose-700 border-rose-200"
                                  : lead.priority === "Warm"
                                    ? "bg-amber-100 text-amber-700 border-amber-200"
                                    : "bg-blue-100 text-blue-700 border-blue-200"
                              }`}
                            >
                              {lead.priority}
                            </span>
                            <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">
                              {lead.source}
                            </p>
                          </div>
                        </td>
                        <td className="p-6">
                          <span
                            className={`text-xs font-black tracking-tighter ${lead.isEscalated ? "text-rose-600" : "text-gray-700"}`}
                          >
                            {lead.assignedTo}
                          </span>
                        </td>
                        <td className="p-6">
                          <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest flex items-center gap-1">
                            <Calendar size={12} /> {lead.nextFollowUp || "TBD"}
                          </p>
                        </td>
                        <td className="p-6">
                          <span className="px-3 py-1 bg-gray-100 rounded-full text-[9px] font-black uppercase text-gray-500">
                            {lead.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* HRMS SECTION */}
          {activeTab === "hrms" && (
            <div className="space-y-8 animate-in fade-in duration-500">
              <div className="flex flex-col lg:flex-row lg:justify-between lg:items-end gap-6">
                <div>
                  <h2 className="text-4xl font-black text-[#004a2d] tracking-tight">
                    Human Capital
                  </h2>
                  <p className="text-gray-500 font-medium">
                    Lively workforce management and talent acquisition suite.
                  </p>
                </div>
                <div className="flex bg-white p-1 rounded-2xl border border-gray-100 shadow-xl self-start overflow-hidden">
                  <HRSubTab
                    active={hrmsSubTab === "directory"}
                    onClick={() => setHrmsSubTab("directory")}
                    icon={UsersIcon}
                    label="Directory"
                  />
                  <HRSubTab
                    active={hrmsSubTab === "leaves"}
                    onClick={() => setHrmsSubTab("leaves")}
                    icon={ClipboardList}
                    label="Absence"
                  />
                  <HRSubTab
                    active={hrmsSubTab === "payroll"}
                    onClick={() => setHrmsSubTab("payroll")}
                    icon={Wallet}
                    label="Finance"
                  />
                  <HRSubTab
                    active={hrmsSubTab === "recruitment"}
                    onClick={() => setHrmsSubTab("recruitment")}
                    icon={Briefcase}
                    label="Hiring"
                  />
                </div>
              </div>

              {hrmsSubTab === "directory" && (
                <div className="space-y-8">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    <KPIBox
                      title="Total Staff"
                      value={employees.length.toString()}
                      icon={UsersIcon}
                      color="blue"
                    />
                    <KPIBox
                      title="Efficiency"
                      value="92.4%"
                      icon={Gauge}
                      color="emerald"
                    />
                    <KPIBox
                      title="Performance"
                      value="86"
                      icon={Star}
                      color="amber"
                    />
                    <KPIBox
                      title="Cities"
                      value="18"
                      icon={MapPin}
                      color="rose"
                    />
                  </div>
                  <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-2xl overflow-hidden">
                    <div className="p-8 border-b border-gray-50 flex flex-col md:flex-row justify-between items-center gap-6 bg-gray-50/30">
                      <div className="relative w-full md:w-[450px]">
                        <Search
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                          size={18}
                        />
                        <input
                          value={empSearch}
                          onChange={(e) => setEmpSearch(e.target.value)}
                          type="text"
                          placeholder="Identify staff node..."
                          className="w-full bg-white border border-gray-200 rounded-2xl py-3 pl-12 pr-6 text-sm shadow-sm outline-none focus:ring-2 focus:ring-[#004a2d]"
                        />
                      </div>
                      <button
                        onClick={() => setModals({ ...modals, employee: true })}
                        className="flex items-center gap-3 px-8 py-3.5 bg-[#004a2d] text-white rounded-xl font-black text-xs shadow-xl hover:scale-105 active:scale-95 transition-all"
                      >
                        <UserPlus size={18} /> Onboard Staff
                      </button>
                    </div>
                    <table className="w-full text-left">
                      <thead>
                        <tr className="bg-gray-50/50 border-b border-gray-100">
                          <th
                            className="p-6 text-[10px] font-black uppercase text-gray-400 tracking-widest cursor-pointer"
                            onClick={() => toggleSort("name")}
                          >
                            Identity
                          </th>
                          <th className="p-6 text-[10px] font-black uppercase text-gray-400 tracking-widest">
                            Role
                          </th>
                          <th className="p-6 text-[10px] font-black uppercase text-gray-400 tracking-widest">
                            Score
                          </th>
                          <th className="p-6 text-[10px] font-black uppercase text-gray-400 tracking-widest">
                            Status
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredEmployees.map((emp) => (
                          <tr
                            key={emp.id}
                            onClick={() => setSelectedEmployee(emp)}
                            className="border-b border-gray-50 hover:bg-emerald-50/20 cursor-pointer group transition-colors"
                          >
                            <td className="p-6">
                              <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center font-black text-[#004a2d] shadow-sm">
                                  {emp.name.charAt(0)}
                                </div>
                                <div>
                                  <p className="text-sm font-black text-gray-900">
                                    {emp.name}
                                  </p>
                                  <p className="text-[10px] text-gray-400 font-bold">
                                    {emp.email}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="p-6">
                              <p className="text-sm font-bold text-gray-700 tracking-tight">
                                {emp.role}
                              </p>
                              <p className="text-[10px] font-black text-emerald-600 uppercase">
                                {emp.department}
                              </p>
                            </td>
                            <td className="p-6">
                              <div className="flex items-center gap-3">
                                <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                                  <div
                                    className="h-full bg-emerald-500 rounded-full"
                                    style={{
                                      width: `${emp.performanceScore}%`,
                                    }}
                                  />
                                </div>
                                <span className="text-xs font-black text-gray-700">
                                  {emp.performanceScore}%
                                </span>
                              </div>
                            </td>
                            <td className="p-6">
                              <span
                                className={`px-4 py-1 rounded-lg text-[9px] font-black uppercase ${emp.status === "Active" ? "bg-emerald-100 text-emerald-700 shadow-sm" : "bg-amber-100 text-amber-700"}`}
                              >
                                {emp.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
              {/* Other subtabs handled internally... */}
              {hrmsSubTab === "leaves" && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100">
                    <h3 className="text-2xl font-black text-gray-900 tracking-tight">
                      Attendance & Leaves
                    </h3>
                    <button
                      onClick={() => setModals({ ...modals, leave: true })}
                      className="px-8 py-3 bg-[#004a2d] text-white rounded-2xl font-black text-xs shadow-xl"
                    >
                      Apply Absence
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {leaves.map((req) => (
                      <div
                        key={req.id}
                        className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-lg flex items-center justify-between hover:border-[#004a2d] transition-all"
                      >
                        <div className="flex items-center gap-5">
                          <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center text-[#004a2d] shadow-inner">
                            <Clock size={28} />
                          </div>
                          <div>
                            <h4 className="font-black text-lg text-gray-900">
                              {req.employeeName}
                            </h4>
                            <p className="text-xs font-bold text-gray-400">
                              {req.type} • {req.startDate} to {req.endDate}
                            </p>
                            <p className="text-[10px] font-medium text-gray-400 mt-2 italic">
                              "{req.reason}"
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          {req.status === "Pending" ? (
                            <>
                              <button
                                onClick={() =>
                                  setLeaves(
                                    leaves.map((l) =>
                                      l.id === req.id
                                        ? { ...l, status: "Rejected" }
                                        : l,
                                    ),
                                  )
                                }
                                className="p-3 text-rose-500 hover:bg-rose-50 rounded-2xl"
                              >
                                <X size={20} />
                              </button>
                              <button
                                onClick={() =>
                                  setLeaves(
                                    leaves.map((l) =>
                                      l.id === req.id
                                        ? { ...l, status: "Approved" }
                                        : l,
                                    ),
                                  )
                                }
                                className="p-3 text-emerald-500 hover:bg-emerald-50 rounded-2xl"
                              >
                                <CheckCircle2 size={20} />
                              </button>
                            </>
                          ) : (
                            <span
                              className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest ${req.status === "Approved" ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}
                            >
                              {req.status}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {hrmsSubTab === "payroll" && (
                <div className="space-y-6">
                  <div className="bg-emerald-900 text-white p-12 rounded-[3rem] flex flex-col lg:flex-row justify-between items-center shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-12 opacity-10">
                      <Wallet size={240} />
                    </div>
                    <div className="z-10 text-center lg:text-left">
                      <p className="text-emerald-100 text-xs font-black uppercase tracking-[0.3em] mb-2">
                        Cycle: November 2023
                      </p>
                      <h4 className="text-6xl font-black tracking-tighter">
                        ₹
                        {payroll
                          .reduce((a, b) => a + b.netPay, 0)
                          .toLocaleString()}
                      </h4>
                    </div>
                    <button
                      onClick={handleProcessPayroll}
                      className="z-10 bg-[#f7c04b] text-[#004a2d] px-12 py-5 rounded-[1.5rem] font-black shadow-xl hover:scale-105 transition-all text-sm uppercase"
                    >
                      Process Bulk Payroll
                    </button>
                  </div>
                  <div className="bg-white rounded-[3rem] border border-gray-100 shadow-xl overflow-hidden">
                    <table className="w-full text-left">
                      <thead className="bg-gray-50/80 border-b border-gray-100">
                        <tr>
                          <th className="p-8 text-[10px] font-black uppercase text-gray-400 tracking-widest">
                            Node
                          </th>
                          <th className="p-8 text-[10px] font-black uppercase text-gray-400 tracking-widest">
                            Base
                          </th>
                          <th className="p-8 text-[10px] font-black uppercase text-gray-400 tracking-widest">
                            Net Payable
                          </th>
                          <th className="p-8 text-[10px] font-black uppercase text-gray-400 tracking-widest">
                            Status
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {payroll.map((p) => (
                          <tr key={p.id} className="border-b border-gray-50">
                            <td className="p-8 font-black text-gray-900">
                              {p.employeeName}
                            </td>
                            <td className="p-8 text-sm font-bold text-gray-500">
                              ₹{p.baseSalary.toLocaleString()}
                            </td>
                            <td className="p-8 font-black text-[#004a2d] text-lg">
                              ₹{p.netPay.toLocaleString()}
                            </td>
                            <td className="p-8">
                              <span
                                className={`px-5 py-1.5 rounded-full text-[10px] font-black uppercase ${p.status === "Paid" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}
                              >
                                {p.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* SUPPORT SECTION */}
          {activeTab === "support" && (
            <div className="space-y-8 animate-in fade-in duration-300">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div>
                  <h2 className="text-4xl font-black text-gray-900 tracking-tight">
                    Service Risk Desk
                  </h2>
                  <p className="text-sm text-gray-500 font-medium">
                    Lively mitigation of customer issues and risks.
                  </p>
                </div>
                <button
                  onClick={() => setModals({ ...modals, ticket: true })}
                  className="flex items-center gap-3 px-10 py-4 bg-rose-600 text-white rounded-[1.5rem] font-black text-xs shadow-xl hover:scale-105 transition-all"
                >
                  <Plus size={20} /> Raise Risk Node
                </button>
              </div>
              <div className="bg-white rounded-[3rem] border border-gray-100 shadow-2xl overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-gray-50/80 border-b border-gray-100">
                    <tr>
                      <th className="p-8 text-[10px] font-black uppercase text-gray-400 tracking-widest">
                        Subject
                      </th>
                      <th className="p-8 text-[10px] font-black uppercase text-gray-400 tracking-widest">
                        Client Node
                      </th>
                      <th className="p-8 text-[10px] font-black uppercase text-gray-400 tracking-widest text-center">
                        Risk Level
                      </th>
                      <th className="p-8 text-[10px] font-black uppercase text-gray-400 tracking-widest">
                        Resolution
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {tickets.map((t) => (
                      <tr
                        key={t.id}
                        onClick={() => setSelectedTicket(t)}
                        className="hover:bg-rose-50/10 transition-all cursor-pointer"
                      >
                        <td className="p-8 font-black text-gray-900 text-lg tracking-tight">
                          {t.subject}
                        </td>
                        <td className="p-8 text-sm font-bold text-gray-600">
                          {t.customer}
                        </td>
                        <td className="p-8 text-center">
                          <span
                            className={`px-5 py-1.5 rounded-full text-[10px] font-black uppercase border ${t.priority === "High" ? "bg-rose-100 text-rose-700 border-rose-200 shadow-sm" : "bg-gray-100 text-gray-600 border-gray-200"}`}
                          >
                            {t.priority} Risk
                          </span>
                        </td>
                        <td className="p-8">
                          <span
                            className={`px-5 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${t.status === "Resolved" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}
                          >
                            {t.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ORDERS SECTION */}
          {activeTab === "orders" && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="flex justify-between items-center">
                <h2 className="text-3xl font-black text-gray-900 tracking-tight">
                  Order Ledger
                </h2>
                <button className="flex items-center gap-2 px-6 py-3 bg-white border border-gray-200 rounded-2xl font-black text-[10px] uppercase shadow-sm">
                  <Download size={14} /> Node Export
                </button>
              </div>
              <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-2xl overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-gray-50/50 border-b border-gray-100">
                    <tr>
                      <th className="p-6 text-[10px] font-black uppercase tracking-widest text-gray-400">
                        Order ID
                      </th>
                      <th className="p-6 text-[10px] font-black uppercase tracking-widest text-gray-400">
                        Client
                      </th>
                      <th className="p-6 text-[10px] font-black uppercase tracking-widest text-gray-400">
                        SKU
                      </th>
                      <th className="p-6 text-[10px] font-black uppercase tracking-widest text-gray-400">
                        Value
                      </th>
                      <th className="p-6 text-[10px] font-black uppercase tracking-widest text-gray-400 text-center">
                        State
                      </th>
                      <th className="p-6 text-[10px] font-black uppercase tracking-widest text-gray-400">
                        Log Date
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {orders.map((order) => (
                      <tr
                        key={order.id}
                        onClick={() => setSelectedOrder(order)}
                        className="hover:bg-gray-50/50 transition-colors cursor-pointer"
                      >
                        <td className="p-6 text-sm font-black text-gray-900">
                          {order.id}
                        </td>
                        <td className="p-6 text-sm font-bold text-gray-700">
                          {order.customer}
                        </td>
                        <td className="p-6 text-sm font-medium text-gray-500">
                          {order.product}
                        </td>
                        <td className="p-6 text-sm font-black text-[#004a2d]">
                          ₹{order.amount.toLocaleString()}
                        </td>
                        <td className="p-6 text-center">
                          <span
                            className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                              order.status === "Delivered"
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-amber-100 text-amber-700"
                            }`}
                          >
                            {order.status}
                          </span>
                        </td>
                        <td className="p-6 text-sm font-bold text-gray-400">
                          {order.date}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* --- MODALS --- */}
      {modals.lead && (
        <FormModal
          title="Acquire New Lead Profile"
          onClose={() => setModals({ ...modals, lead: false })}
          onSubmit={handleAddLead}
        >
          <FormInput
            name="name"
            label="Identity Name"
            required
            placeholder="Full Name"
          />
          <div className="grid grid-cols-2 gap-4">
            <FormInput
              name="phone"
              label="Contact Frequency"
              required
              placeholder="+91..."
            />
            <FormInput
              name="email"
              label="Digital Mail"
              required
              placeholder="name@domain.com"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormInput
              name="city"
              label="Geographic Node (City)"
              required
              placeholder="e.g. Pune"
            />
            <FormSelect
              name="source"
              label="Acquisition Source"
              options={[
                "Instagram",
                "Google Ads",
                "Facebook",
                "Referral",
                "Website",
              ]}
            />
          </div>
          <FormSelect
            name="priority"
            label="Conversion Priority"
            options={["Hot", "Warm", "Cold"]}
          />
        </FormModal>
      )}

      {modals.employee && (
        <FormModal
          title="Node Onboarding"
          onClose={() => setModals({ ...modals, employee: false })}
          onSubmit={handleOnboardEmployee}
        >
          <FormInput
            name="name"
            label="Operational Identity"
            required
            placeholder="Full Name"
          />
          <div className="grid grid-cols-2 gap-4">
            <FormInput
              name="role"
              label="Domain Title"
              required
              placeholder="Job Title"
            />
            <FormSelect
              name="department"
              label="Division"
              options={[
                "Sales",
                "Marketing",
                "Customer Success",
                "Production",
                "HR",
                "Finance",
              ]}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormInput
              name="salary"
              label="Monthly Value (₹)"
              type="number"
              required
            />
            <FormInput
              name="email"
              label="Intra-Mail"
              required
              placeholder="identity@femi9.in"
            />
          </div>
        </FormModal>
      )}

      {modals.ticket && (
        <FormModal
          title="Incident Record"
          onClose={() => setModals({ ...modals, ticket: false })}
          onSubmit={handleAddTicket}
        >
          <FormInput
            name="subject"
            label="Incident Context"
            required
            placeholder="Summary of issue..."
          />
          <FormInput name="customer" label="Reporting Client" required />
          <FormSelect
            name="priority"
            label="Risk Threshold"
            options={["Low", "Medium", "High"]}
          />
        </FormModal>
      )}

      {/* --- ORDER DETAIL MODAL --- */}
      {selectedOrder && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-xl animate-in fade-in duration-500">
          <div className="bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-500">
            <div className="bg-[#004a2d] p-12 text-white flex justify-between items-start relative">
              <div className="absolute top-0 right-0 p-12 opacity-10">
                <ShoppingBag size={160} />
              </div>
              <div className="flex gap-8 z-10">
                <div className="w-24 h-24 bg-white/20 backdrop-blur-md rounded-[2rem] flex items-center justify-center text-4xl font-black border-2 border-white/20">
                  <Package size={48} />
                </div>
                <div>
                  <h3 className="text-3xl font-black tracking-tight">
                    {selectedOrder.id}
                  </h3>
                  <p className="text-emerald-100 font-bold text-lg uppercase tracking-widest">
                    {selectedOrder.customer} • SKU: {selectedOrder.product}
                  </p>
                  <div className="flex gap-6 mt-4 text-sm opacity-80 items-center">
                    <span className="flex items-center gap-2">
                      <CreditCard size={16} /> Total: ₹
                      {selectedOrder.amount.toLocaleString()}
                    </span>
                    <span className="flex items-center gap-2">
                      <Calendar size={16} /> Logged: {selectedOrder.date}
                    </span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="p-3 hover:bg-white/10 rounded-full transition-all group z-10"
              >
                <X size={28} className="group-hover:rotate-90 transition-all" />
              </button>
            </div>
            <div className="p-12 grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-8">
                <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                  Logistics Tracking
                </h4>
                <div className="space-y-6">
                  <TrackingStep
                    active={true}
                    label="Order Confirmed"
                    time="10:00 AM, 20 Oct"
                  />
                  <TrackingStep
                    active={true}
                    label="Picked by Courier"
                    time="02:30 PM, 20 Oct"
                  />
                  <TrackingStep
                    active={selectedOrder.status === "Delivered"}
                    label="Delivered"
                    time={
                      selectedOrder.status === "Delivered"
                        ? "04:00 PM, 21 Oct"
                        : "Estimated tomorrow"
                    }
                  />
                </div>
              </div>
              <div className="space-y-8">
                <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                  Actions & Details
                </h4>
                <div className="space-y-4">
                  <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                    <span className="text-xs text-gray-400 font-black uppercase">
                      Current State
                    </span>
                    <span className="text-sm font-black text-emerald-600 uppercase tracking-widest">
                      {selectedOrder.status}
                    </span>
                  </div>
                  <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                    <span className="text-xs text-gray-400 font-black uppercase">
                      Courier Partner
                    </span>
                    <span className="text-sm font-black text-gray-800">
                      BlueDart Express
                    </span>
                  </div>
                </div>
                <button className="w-full py-4 bg-[#004a2d] text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl flex items-center justify-center gap-3 hover:scale-105 active:scale-95 transition-all">
                  <Truck size={18} /> Regenerate Shipping Label
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- SUPPORT TICKET DETAIL MODAL --- */}
      {selectedTicket && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-xl animate-in fade-in duration-500">
          <div className="bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-500">
            <div
              className={`p-12 text-white flex justify-between items-start relative ${selectedTicket.priority === "High" ? "bg-rose-600" : "bg-[#004a2d]"}`}
            >
              <div className="absolute top-0 right-0 p-12 opacity-10">
                <TicketIcon size={160} />
              </div>
              <div className="flex gap-8 z-10">
                <div className="w-24 h-24 bg-white/20 backdrop-blur-md rounded-[2rem] flex items-center justify-center text-4xl font-black border-2 border-white/20">
                  <ShieldAlert size={48} />
                </div>
                <div>
                  <h3 className="text-3xl font-black tracking-tight">
                    {selectedTicket.subject}
                  </h3>
                  <p className="text-white opacity-80 font-bold text-lg uppercase tracking-widest">
                    {selectedTicket.customer} • ID: {selectedTicket.id}
                  </p>
                  <div className="flex gap-6 mt-4 text-sm opacity-80 items-center">
                    <span className="flex items-center gap-2 uppercase font-black tracking-widest">
                      <Flag size={16} /> Risk: {selectedTicket.priority}
                    </span>
                    <span className="flex items-center gap-2">
                      <User size={16} /> Assigned: {selectedTicket.assignedTo}
                    </span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedTicket(null)}
                className="p-3 hover:bg-white/10 rounded-full transition-all group z-10"
              >
                <X size={28} className="group-hover:rotate-90 transition-all" />
              </button>
            </div>
            <div className="p-12 grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-8">
                <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                  AI Resolution Intelligence
                </h4>
                <div className="bg-emerald-50 p-6 rounded-[1.5rem] border border-emerald-100 space-y-4">
                  <p className="text-xs text-emerald-800 leading-relaxed font-medium">
                    "This client is reporting a product quality issue. AI
                    suggests prioritizing immediate replacement and issuing a
                    ₹200 apology voucher to maintain loyalty."
                  </p>
                  <div className="flex items-center gap-2 text-[10px] font-black text-emerald-600 uppercase">
                    <Activity size={14} /> Resolution Probability: 94%
                  </div>
                </div>
              </div>
              <div className="space-y-8">
                <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                  Incident Lifecycle
                </h4>
                <div className="space-y-4">
                  <button
                    onClick={() => {
                      const updated = tickets.map((t) =>
                        t.id === selectedTicket.id
                          ? { ...t, status: "Resolved" as any }
                          : t,
                      );
                      setTickets(updated);
                      setSelectedTicket({
                        ...selectedTicket,
                        status: "Resolved" as any,
                      });
                    }}
                    className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-lg flex items-center justify-center gap-3 hover:scale-105 active:scale-95 transition-all"
                  >
                    <CheckCircle2 size={18} /> Mark as Resolved
                  </button>
                  <button className="w-full py-4 bg-gray-100 text-gray-500 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-3">
                    <MessageSquare size={18} /> Post Internal Note
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- EMPLOYEE DETAIL POPUP --- */}
      {selectedEmployee && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-xl animate-in fade-in duration-500">
          <div className="bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-500">
            <div className="bg-[#004a2d] p-12 text-white flex justify-between items-start relative">
              <div className="absolute top-0 right-0 p-12 opacity-10">
                <UserCircle2 size={160} />
              </div>
              <div className="flex gap-8 z-10">
                <div className="w-24 h-24 bg-white/20 backdrop-blur-md rounded-[2rem] flex items-center justify-center text-4xl font-black border-2 border-white/20">
                  {selectedEmployee.name.charAt(0)}
                </div>
                <div>
                  <h3 className="text-3xl font-black tracking-tight">
                    {selectedEmployee.name}
                  </h3>
                  <p className="text-emerald-100 font-bold text-lg uppercase tracking-widest">
                    {selectedEmployee.role} • {selectedEmployee.department}
                  </p>
                  <div className="flex gap-6 mt-4 text-sm opacity-80">
                    <span className="flex items-center gap-2">
                      <Mail size={16} /> {selectedEmployee.email}
                    </span>
                    <span className="flex items-center gap-2">
                      <Phone size={16} /> {selectedEmployee.phone}
                    </span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedEmployee(null)}
                className="p-3 hover:bg-white/10 rounded-full transition-all group z-10"
              >
                <X size={28} className="group-hover:rotate-90 transition-all" />
              </button>
            </div>
            <div className="p-12 grid grid-cols-2 gap-10">
              <div className="space-y-8">
                <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                  Efficiency Metrics
                </h4>
                <div className="flex items-center gap-6 bg-gray-50 p-8 rounded-[2rem] border border-gray-100 shadow-inner">
                  <div className="w-16 h-16 rounded-full border-4 border-emerald-500 flex items-center justify-center font-black text-emerald-600 text-xl shadow-lg bg-white">
                    {selectedEmployee.performanceScore}
                  </div>
                  <div>
                    <p className="font-black text-gray-900 text-lg tracking-tight">
                      Node Score
                    </p>
                    <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">
                      Global Rating
                    </p>
                  </div>
                </div>
              </div>
              <div className="space-y-8">
                <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                  Dossier / Finance
                </h4>
                <div className="space-y-4">
                  <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                    <span className="text-xs text-gray-400 font-black uppercase">
                      Base Value
                    </span>
                    <span className="text-sm font-black text-[#004a2d]">
                      ₹{selectedEmployee.salary.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                    <span className="text-xs text-gray-400 font-black uppercase">
                      Joined
                    </span>
                    <span className="text-sm font-black text-gray-800">
                      {selectedEmployee.joiningDate}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => downloadResume(selectedEmployee.name)}
                  className="w-full py-4 bg-[#004a2d] text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl flex items-center justify-center gap-3 hover:scale-105 active:scale-95 transition-all"
                >
                  <FileDown size={18} /> Download Full Dossier
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- LEAD DETAIL PANEL --- */}
      {selectedLead && (
        <LeadDetailPanel
          lead={selectedLead}
          executives={employees.filter((e) => e.department === "Sales")}
          onClose={() => setSelectedLead(null)}
          onStartCall={(l) => setActiveCallLead(l)}
          onUpdateLead={(updatedLead) => {
            setLeads(
              leads.map((l) => (l.id === updatedLead.id ? updatedLead : l)),
            );
            setSelectedLead(updatedLead);
          }}
        />
      )}

      {/* --- ACTIVE CALL OVERLAY --- */}
      {activeCallLead && (
        <CallOverlay
          lead={activeCallLead}
          onEndCall={handleEndCall}
          isSummarizing={isSummarizing}
        />
      )}

      {/* Floating AI Assistant */}
      <button
        onClick={() => setShowChat(!showChat)}
        className="fixed bottom-8 right-8 w-16 h-16 bg-[#004a2d] text-white rounded-[1.5rem] shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all z-50 border-2 border-[#f7c04b]"
      >
        <MessageSquare size={28} />
      </button>

      {showChat && <AIChatWindow onClose={() => setShowChat(false)} />}
    </div>
  );
};

// --- SUB-COMPONENTS ---

const HRSubTab: React.FC<{
  active: boolean;
  onClick: () => void;
  icon: any;
  label: string;
}> = ({ active, onClick, icon: Icon, label }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2 px-6 py-3 rounded-xl transition-all font-bold ${
      active
        ? "bg-[#004a2d] text-white shadow-lg"
        : "text-gray-500 hover:bg-gray-50"
    }`}
  >
    <Icon size={18} />
    <span>{label}</span>
  </button>
);

const KPIBox: React.FC<{
  title: string;
  value: string;
  icon: any;
  color: string;
}> = ({ title, value, icon: Icon, color }) => {
  const colorMap: any = {
    blue: "bg-blue-50 text-blue-600",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
    rose: "bg-rose-50 text-rose-600",
  };
  return (
    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
      <div
        className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${colorMap[color] || colorMap.blue}`}
      >
        <Icon size={24} />
      </div>
      <p className="text-gray-500 text-xs font-black uppercase tracking-widest">
        {title}
      </p>
      <p className="text-2xl font-black mt-1">{value}</p>
    </div>
  );
};

const FormModal: React.FC<{
  title: string;
  onClose: () => void;
  onSubmit: (e: any) => void;
  children: React.ReactNode;
}> = ({ title, onClose, onSubmit, children }) => (
  <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/50 backdrop-blur-md">
    <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden">
      <div className="p-6 border-b border-gray-100 flex justify-between items-center">
        <h3 className="font-black text-xl text-[#004a2d]">{title}</h3>
        <button
          onClick={onClose}
          className="p-2 hover:bg-gray-100 rounded-full"
        >
          <X size={20} />
        </button>
      </div>
      <form onSubmit={onSubmit} className="p-6 space-y-4">
        {children}
        <button
          type="submit"
          className="w-full py-4 bg-[#004a2d] text-white rounded-xl font-black text-sm shadow-lg mt-4"
        >
          Save Entry
        </button>
      </form>
    </div>
  </div>
);

const FormInput: React.FC<{
  name: string;
  label: string;
  placeholder?: string;
  type?: string;
  required?: boolean;
}> = ({ name, label, placeholder, type = "text", required }) => (
  <div className="space-y-1">
    <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest">
      {label}
    </label>
    <input
      name={name}
      type={type}
      required={required}
      placeholder={placeholder}
      className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-[#004a2d] outline-none"
    />
  </div>
);

const FormSelect: React.FC<{
  name: string;
  label: string;
  options: string[];
}> = ({ name, label, options }) => (
  <div className="space-y-1">
    <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest">
      {label}
    </label>
    <select
      name={name}
      className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-[#004a2d] outline-none appearance-none"
    >
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  </div>
);

const TrackingStep: React.FC<{
  active: boolean;
  label: string;
  time: string;
}> = ({ active, label, time }) => (
  <div className="flex gap-4">
    <div className="flex flex-col items-center">
      <div
        className={`w-4 h-4 rounded-full ${active ? "bg-emerald-500" : "bg-gray-200"} z-10`}
      />
      <div className="w-0.5 flex-1 bg-gray-100" />
    </div>
    <div className="pb-6">
      <p
        className={`text-sm font-black ${active ? "text-gray-900" : "text-gray-400"}`}
      >
        {label}
      </p>
      <p className="text-[10px] font-bold text-gray-400">{time}</p>
    </div>
  </div>
);

const LeadDetailPanel: React.FC<{
  lead: Lead;
  executives: Employee[];
  onClose: () => void;
  onStartCall: (l: Lead) => void;
  onUpdateLead: (l: Lead) => void;
}> = ({ lead, executives, onClose, onStartCall, onUpdateLead }) => {
  const [note, setNote] = useState("");
  const [cta, setCta] = useState("");
  const [scheduledDate, setScheduledDate] = useState("");
  const [logType, setLogType] = useState<LeadInteraction["type"]>("Note");
  const [summary, setSummary] = useState<string>("");
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [assignmentRec, setAssignmentRec] = useState<string>("");
  const [loadingAssignment, setLoadingAssignment] = useState(false);

  const fetchAISummary = async () => {
    setLoadingSummary(true);
    try {
      const res = await geminiService.summarizeLeadInteractions(
        lead.name,
        lead.interactions,
      );
      setSummary(res || "No summary generated.");
    } catch (e) {
      setSummary("Failed to fetch summary.");
    } finally {
      setLoadingSummary(false);
    }
  };

  const fetchAssignmentRec = async () => {
    setLoadingAssignment(true);
    try {
      const res = await geminiService.getSmartAssignmentRecommendation(
        lead,
        executives,
      );
      setAssignmentRec(res || "No recommendation.");
    } catch (e) {
      setAssignmentRec("Failed to fetch recommendation.");
    } finally {
      setLoadingAssignment(false);
    }
  };

  const handleAddLog = () => {
    if (!note.trim()) return;
    const newLog: LeadInteraction = {
      id: Math.random().toString(36).substr(2, 9),
      type: logType,
      content: note,
      callToAction: cta,
      scheduledDate: logType === "Reminder" ? scheduledDate : undefined,
      timestamp: new Date().toLocaleString(),
      performedBy: "Admin User",
    };

    let updatedLead = { ...lead, interactions: [newLog, ...lead.interactions] };

    // If it's a reminder, update the overall nextFollowUp of the lead
    if (logType === "Reminder" && scheduledDate) {
      updatedLead.nextFollowUp = scheduledDate;
    }

    onUpdateLead(updatedLead);
    setNote("");
    setCta("");
    setScheduledDate("");
  };

  return (
    <div className="fixed inset-y-0 right-0 w-full max-w-xl bg-white shadow-2xl z-[150] flex flex-col animate-in slide-in-from-right duration-500 rounded-l-[3rem] overflow-hidden border-l border-gray-100">
      <div
        className={`p-8 border-b flex justify-between items-center text-white ${lead.isEscalated ? "bg-rose-600" : "bg-[#004a2d]"}`}
      >
        <div>
          <h3 className="text-2xl font-black">{lead.name}</h3>
          <p className="text-xs font-bold opacity-70 uppercase tracking-widest">
            {lead.city} • {lead.id}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => onStartCall(lead)}
            className="p-3 bg-white/20 hover:bg-white/30 rounded-xl transition-all shadow-lg"
          >
            <PhoneCall size={20} />
          </button>
          <button
            onClick={onClose}
            className="p-3 hover:bg-white/10 rounded-full transition-colors"
          >
            <X size={24} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
        {/* LEAD HEALTH / AI SUMMARY */}
        <div className="bg-emerald-50 p-6 rounded-3xl border border-emerald-100 space-y-4 shadow-sm">
          <div className="flex justify-between items-center">
            <h4 className="text-[10px] font-black text-emerald-800 uppercase tracking-widest flex items-center gap-2">
              <Sparkles size={14} /> Intelligence Trajectory
            </h4>
            {!summary && !loadingSummary && (
              <button
                onClick={fetchAISummary}
                className="text-[10px] font-black text-emerald-600 underline"
              >
                Generate Analysis
              </button>
            )}
          </div>
          {loadingSummary ? (
            <div className="flex items-center gap-2 text-emerald-600 animate-pulse">
              <Loader2 size={14} className="animate-spin" />
              <span className="text-xs font-bold uppercase tracking-tighter">
                Analyzing interaction nodes...
              </span>
            </div>
          ) : (
            <p className="text-xs text-emerald-900 leading-relaxed italic">
              {summary ||
                "Analyze lead trajectory to uncover hidden conversion opportunities."}
            </p>
          )}
          {lead.nextFollowUp && (
            <div className="pt-2 border-t border-emerald-100 flex justify-between items-center text-[10px] font-black text-emerald-700 uppercase tracking-widest">
              <span>Target Follow-up:</span>
              <span>{lead.nextFollowUp}</span>
            </div>
          )}
        </div>

        {/* INTERACTION LOGGING PANEL */}
        <div className="space-y-4">
          <div className="flex gap-2 p-1 bg-gray-50 rounded-2xl border border-gray-200">
            {(["Note", "Call", "Meeting", "Reminder"] as const).map((type) => (
              <button
                key={type}
                onClick={() => setLogType(type)}
                className={`flex-1 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                  logType === type
                    ? "bg-[#004a2d] text-white shadow-md"
                    : "text-gray-400 hover:text-gray-600"
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {logType === "Reminder" && (
              <div className="space-y-1">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
                  Schedule Wake-up Node
                </label>
                <input
                  type="date"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs font-black uppercase tracking-widest focus:ring-2 focus:ring-[#004a2d] outline-none"
                />
              </div>
            )}
            <div className="space-y-1">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
                Context Note
              </label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={`Log ${logType.toLowerCase()} details...`}
                className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3 text-sm min-h-[100px] focus:ring-2 focus:ring-[#004a2d] outline-none transition-all resize-none"
              />
            </div>
            <button
              onClick={handleAddLog}
              disabled={!note.trim()}
              className="w-full py-4 bg-[#004a2d] text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50"
            >
              Log Interaction node
            </button>
          </div>
        </div>

        {/* TIMELINE */}
        <div className="space-y-6 pt-4">
          <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] border-b border-gray-100 pb-3">
            Interaction History Node
          </h4>
          <div className="space-y-6">
            {lead.interactions.length > 0 ? (
              lead.interactions.map((i) => (
                <div key={i.id} className="relative pl-8 group">
                  <div
                    className={`absolute left-0 top-1 w-5 h-5 rounded-full border-4 border-white shadow-md z-10 transition-transform group-hover:scale-125 ${
                      i.type === "Reminder"
                        ? "bg-amber-500"
                        : i.type === "Call"
                          ? "bg-emerald-500"
                          : "bg-[#004a2d]"
                    }`}
                  />
                  <div className="absolute left-[9px] top-5 bottom-0 w-0.5 bg-gray-100 group-last:hidden" />

                  <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm group-hover:shadow-md transition-all">
                    <div className="flex justify-between items-start mb-2">
                      <span
                        className={`text-[9px] font-black uppercase tracking-[0.2em] flex items-center gap-1.5 ${
                          i.type === "Reminder"
                            ? "text-amber-600"
                            : "text-gray-400"
                        }`}
                      >
                        {i.type === "Reminder" ? (
                          <BellRing size={10} />
                        ) : (
                          <MessageSquare size={10} />
                        )}
                        {i.type}
                      </span>
                      <span className="text-[8px] font-bold text-gray-300">
                        {i.timestamp}
                      </span>
                    </div>
                    <p className="text-xs text-gray-700 leading-relaxed font-medium">
                      {i.content}
                    </p>
                    {i.scheduledDate && (
                      <div className="mt-3 p-2 bg-amber-50 rounded-lg border border-amber-100 flex items-center gap-2">
                        <Clock size={12} className="text-amber-600" />
                        <span className="text-[9px] font-black text-amber-700 uppercase tracking-widest">
                          WAKE-UP SCHEDULED: {i.scheduledDate}
                        </span>
                      </div>
                    )}
                    <p className="text-[8px] font-black text-[#004a2d] mt-3 uppercase opacity-40 text-right tracking-widest">
                      Identified by: {i.performedBy}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-12 text-center space-y-3 opacity-20">
                <ClipboardList size={48} className="mx-auto" />
                <p className="text-xs font-black uppercase tracking-widest">
                  Zero interaction nodes detected
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const AIChatWindow: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [messages, setMessages] = useState<
    { role: "user" | "ai"; text: string }[]
  >([
    {
      role: "ai",
      text: "Identity: Femi9 Intelligence Core. Initialized and awaiting query.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current)
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: userMsg }]);
    setLoading(true);

    try {
      const res = await geminiService.chat(userMsg);
      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text: res.text || "Process interrupted by local node error.",
        },
      ]);
    } catch (e) {
      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text: "Connectivity issues detected. Neural links failing.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-28 right-8 w-96 h-[550px] bg-white rounded-[2.5rem] shadow-[0_40px_100px_-20px_rgba(0,0,0,0.4)] z-[200] flex flex-col overflow-hidden border border-gray-100 animate-in slide-in-from-bottom-8 duration-500">
      <div className="bg-[#004a2d] p-6 text-white flex justify-between items-center relative">
        <div className="absolute top-0 right-0 p-10 opacity-5">
          <Sparkles size={100} />
        </div>
        <div className="flex items-center gap-3 z-10">
          <div className="w-10 h-10 bg-[#f7c04b] rounded-xl flex items-center justify-center text-[#004a2d] font-black shadow-lg">
            AI
          </div>
          <div>
            <h4 className="font-black text-sm">F9 Core Assistant</h4>
            <div className="flex items-center gap-1.5 mt-0.5">
              <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse shadow-[0_0_8px_rgba(52,211,153,1)]" />
              <span className="text-[9px] font-black uppercase tracking-widest opacity-60">
                Neural Link Stable
              </span>
            </div>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-2 hover:bg-white/10 rounded-full transition-all z-10"
        >
          <X size={20} />
        </button>
      </div>

      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 space-y-5 custom-scrollbar bg-gray-50/30"
      >
        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] p-4 rounded-3xl text-xs font-medium leading-relaxed shadow-sm ${
                m.role === "user"
                  ? "bg-[#004a2d] text-white rounded-tr-none"
                  : "bg-white text-gray-800 rounded-tl-none border border-gray-100"
              }`}
            >
              {m.text}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-white p-4 rounded-2xl rounded-tl-none border border-gray-100 shadow-sm flex items-center gap-2">
              <div className="flex gap-1.5">
                <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-duration:0.6s]" />
                <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-duration:0.6s] [animation-delay:0.2s]" />
                <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-duration:0.6s] [animation-delay:0.4s]" />
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="p-5 bg-white border-t border-gray-100">
        <div className="relative group">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Interrogate Intelligence Node..."
            className="w-full bg-gray-50 border-none rounded-3xl py-4 pl-7 pr-16 text-xs font-bold focus:ring-2 focus:ring-[#004a2d] outline-none transition-all placeholder:text-gray-300 shadow-inner"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || loading}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-11 h-11 bg-[#004a2d] text-white rounded-2xl flex items-center justify-center shadow-2xl hover:scale-105 active:scale-95 transition-all disabled:opacity-50"
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

const CallOverlay: React.FC<{
  lead: Lead;
  onEndCall: (duration: number) => void;
  isSummarizing: boolean;
}> = ({ lead, onEndCall, isSummarizing }) => {
  const [timer, setTimer] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => setTimer((t) => t + 1), 1000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = (s: number) => {
    const min = Math.floor(s / 60);
    const sec = s % 60;
    return `${min}:${sec.toString().padStart(2, "0")}`;
  };

  if (isSummarizing) {
    return (
      <div className="fixed inset-0 z-[300] flex items-center justify-center bg-[#004a2d]/95 backdrop-blur-2xl">
        <div className="text-center text-white space-y-8 p-12">
          <div className="relative w-24 h-24 mx-auto mb-4">
            <div className="absolute inset-0 bg-[#f7c04b] rounded-full animate-ping opacity-20" />
            <Loader2
              size={96}
              className="animate-spin text-[#f7c04b] relative z-10"
            />
          </div>
          <h3 className="text-3xl font-black tracking-tighter">
            AI Synthesizing Call Intelligence
          </h3>
          <p className="text-emerald-300 font-bold uppercase tracking-[0.3em] text-xs animate-pulse">
            Extracting actionable insights from audio stream...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center bg-[#004a2d]/90 backdrop-blur-xl animate-in fade-in duration-500">
      <div className="w-full max-w-sm text-center text-white p-12 space-y-10 animate-in zoom-in-95 duration-500">
        <div className="relative mx-auto w-32 h-32">
          <div className="absolute inset-0 bg-white/20 rounded-full animate-ping" />
          <div className="relative w-32 h-32 bg-white/10 rounded-full flex items-center justify-center text-5xl font-black border-2 border-white/20 shadow-2xl">
            {lead.name.charAt(0)}
          </div>
        </div>
        <div>
          <h3 className="text-4xl font-black tracking-tight">{lead.name}</h3>
          <p className="text-emerald-300 font-black uppercase tracking-[0.3em] text-[10px] mt-3">
            {lead.phone}
          </p>
        </div>
        <div className="text-7xl font-black tracking-tighter tabular-nums text-[#f7c04b]">
          {formatTime(timer)}
        </div>
        <div className="flex justify-center gap-8 pt-4">
          <button className="w-16 h-16 bg-white/10 rounded-3xl flex items-center justify-center hover:bg-white/20 transition-all border border-white/20 shadow-xl">
            <MicOff size={28} />
          </button>
          <button className="w-16 h-16 bg-white/10 rounded-3xl flex items-center justify-center hover:bg-white/20 transition-all border border-white/20 shadow-xl">
            <Volume2 size={28} />
          </button>
          <button
            onClick={() => onEndCall(timer)}
            className="w-16 h-16 bg-rose-500 rounded-3xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all shadow-[0_20px_50px_rgba(244,63,94,0.4)] border border-rose-400"
          >
            <PhoneOff size={28} />
          </button>
        </div>
        <p className="text-[9px] font-black uppercase text-emerald-400 tracking-[0.4em] animate-pulse">
          Node: Live Audio Ingestion Stream Active
        </p>
      </div>
    </div>
  );
};

export default App;
