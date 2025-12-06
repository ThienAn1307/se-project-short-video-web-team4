import { Menu } from "lucide-react";

export default function MobileHeader({ onMenuClick }) {
  return (
    <div className="md:hidden fixed top-0 left-0 z-30 p-4">
      <button 
        onClick={onMenuClick} 
        className="p-2 bg-black/20 hover:bg-black/40 text-white rounded-full backdrop-blur-md transition-all shadow-sm"
      >
        <Menu size={24} />
      </button>
    </div>
  );
}