import {ShoppingBag} from 'lucide-react';
import {STORE_INFO} from '../data/catalog';
import type {TabId} from '../types/store';

interface HeaderProps {
  activeTab: TabId;
  cartCount: number;
  onSelectTab: (tab: TabId) => void;
}

const DESKTOP_LINKS: {id: TabId; label: string}[] = [
  {id: 'katalog', label: 'katalog'},
  {id: 'keranjang', label: 'keranjang'},
  {id: 'testimoni', label: 'testimoni'},
  {id: 'tutorial', label: 'tutorial'},
  {id: 'kontak', label: 'kontak'},
];

export function Header({activeTab, cartCount, onSelectTab}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 h-[52px] bg-[#FEEFB6]/90 backdrop-blur-md border-b border-[#432F2E]/10">
      <div className="max-w-3xl mx-auto h-full px-4 flex items-center justify-between gap-4">
        {/* Top-left logo */}
        <button
          type="button"
          onClick={() => onSelectTab('katalog')}
          aria-label="kembali ke katalog c!benya"
          className="flex items-center shrink-0 rounded-xl overflow-hidden border border-[#432F2E]/12 bg-white h-9 px-1.5 shadow-2xs focus-visible:outline-2 focus-visible:outline-[#432F2E]"
        >
          <img
            src={STORE_INFO.logoPath}
            alt="logo c!benya"
            referrerPolicy="no-referrer"
            className="h-7 w-auto object-contain"
          />
        </button>

        {/* Desktop navigation links */}
        <nav className="hidden md:flex items-center gap-5">
          {DESKTOP_LINKS.map((link) => {
            const isActive = activeTab === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => onSelectTab(link.id)}
                className={`text-xs whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  isActive
                    ? 'font-semibold text-[#432F2E] border-[#432F2E]'
                    : 'font-medium text-[#755C5A] border-transparent hover:text-[#432F2E]'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Compact cart trigger */}
        <button
          type="button"
          onClick={() => onSelectTab('keranjang')}
          aria-label={`buka keranjang, ${cartCount} item`}
          className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#FFF9E3] border border-[#432F2E]/12 text-[#432F2E] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#C3DAE8] active:scale-[0.98] transition-all shrink-0 whitespace-nowrap"
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          <span className="tabular-nums">{cartCount}</span>
        </button>
      </div>
    </header>
  );
}
