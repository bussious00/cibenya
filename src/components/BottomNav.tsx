import {
  BookOpen,
  LayoutGrid,
  MessageCircle,
  MessageSquareHeart,
  ShoppingBag,
} from 'lucide-react';
import type {TabId} from '../types/store';

interface BottomNavProps {
  activeTab: TabId;
  cartCount: number;
  onSelectTab: (tab: TabId) => void;
}

const NAV_ITEMS: {
  id: TabId;
  label: string;
  Icon: typeof LayoutGrid;
}[] = [
  {id: 'katalog', label: 'katalog', Icon: LayoutGrid},
  {id: 'keranjang', label: 'keranjang', Icon: ShoppingBag},
  {id: 'testimoni', label: 'testimoni', Icon: MessageSquareHeart},
  {id: 'tutorial', label: 'tutorial', Icon: BookOpen},
  {id: 'kontak', label: 'kontak', Icon: MessageCircle},
];

export function BottomNav({activeTab, cartCount, onSelectTab}: BottomNavProps) {
  return (
    <nav
      aria-label="navigasi utama"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-[60px] bg-[#FFF9E3]/95 backdrop-blur-md border-t border-[#432F2E]/12 pb-[env(safe-area-inset-bottom)]"
    >
      <div className="max-w-3xl mx-auto h-full grid grid-cols-5 items-center px-1">
        {NAV_ITEMS.map(({id, label, Icon}) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              className={`relative h-full min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors duration-150 ${
                isActive ? 'text-[#432F2E]' : 'text-[#755C5A]'
              }`}
            >
              <div className="relative flex items-center justify-center">
                <span
                  className={`px-2.5 py-0.5 rounded-xl transition-colors duration-150 ${
                    isActive ? 'bg-[#C3DAE8]' : 'bg-transparent'
                  }`}
                >
                  <Icon
                    className="w-[18px] h-[18px]"
                    strokeWidth={isActive ? 2.2 : 1.8}
                  />
                </span>

                {id === 'keranjang' && cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#432F2E] text-[#FEEFB6] text-[10px] font-semibold flex items-center justify-center tabular-nums">
                    {cartCount > 99 ? '99+' : cartCount}
                  </span>
                )}
              </div>

              <span
                className={`text-[10px] leading-none tracking-tight whitespace-nowrap ${
                  isActive ? 'font-semibold' : 'font-medium'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
