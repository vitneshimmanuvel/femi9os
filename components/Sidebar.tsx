
import React from 'react';
import { 
  LayoutDashboard, 
  Users, 
  ShoppingBag, 
  Ticket, 
  UserSquare2, 
  Sparkles, 
  Settings,
  Menu,
  X
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const [isOpen, setIsOpen] = React.useState(true);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'leads', label: 'Leads (CRM)', icon: Users },
    { id: 'orders', label: 'Orders', icon: ShoppingBag },
    { id: 'support', label: 'Support', icon: Ticket },
    { id: 'hrms', label: 'HRMS', icon: UserSquare2 },
    { id: 'ai-studio', label: 'AI Innovation Lab', icon: Sparkles },
  ];

  return (
    <div className={`${isOpen ? 'w-64' : 'w-20'} h-screen bg-[#004a2d] text-white flex flex-col transition-all duration-300 relative border-r border-white/10`}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="absolute -right-4 top-10 bg-[#f7c04b] text-[#004a2d] p-1 rounded-full shadow-lg z-50"
      >
        {isOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      <div className="p-6 flex items-center gap-3">
        <div className="w-10 h-10 bg-[#f7c04b] rounded-lg flex items-center justify-center font-bold text-[#004a2d] text-2xl">F9</div>
        {isOpen && <h1 className="text-xl font-bold tracking-tight">CoreOS</h1>}
      </div>

      <nav className="flex-1 px-4 py-6 space-y-2">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center gap-4 p-3 rounded-xl transition-all ${
              activeTab === item.id 
                ? 'bg-[#f7c04b] text-[#004a2d] font-semibold shadow-lg' 
                : 'hover:bg-white/10'
            }`}
          >
            <item.icon size={22} />
            {isOpen && <span>{item.label}</span>}
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-white/10">
        <button className={`w-full flex items-center gap-4 p-3 rounded-xl hover:bg-white/10 transition-all`}>
          <Settings size={22} />
          {isOpen && <span>Settings</span>}
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
