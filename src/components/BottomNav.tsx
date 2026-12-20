import React from 'react';
import { Home, LayoutGrid, RotateCcw, ShoppingBag } from 'lucide-react';
import { CUSTOMER_STRINGS } from '../i18n/customerStrings';
import { CustomerLanguage, NavTab } from '../types';

interface BottomNavProps {
  activeTab: NavTab;
  cartCount: number;
  language: CustomerLanguage;
  onSelectTab: (tab: NavTab) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  cartCount,
  language,
  onSelectTab,
}) => {
  const t = CUSTOMER_STRINGS[language];
  const NAV_ITEMS: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'Home', label: t.navHome, icon: Home },
    { id: 'Categories', label: t.navCategories, icon: LayoutGrid },
    { id: 'Cart', label: t.navCart, icon: ShoppingBag },
    { id: 'BuyAgain', label: t.navBuyAgain, icon: RotateCcw },
  ];

  return (
    <nav
      aria-label="Primary bottom navigation"
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-40 bg-white/95 backdrop-blur-md border-t border-[#E2E8F0]"
    >
      <div className="grid grid-cols-4 h-16 items-center px-2">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={active ? 'page' : undefined}
              className={`relative h-12 flex flex-col items-center justify-center gap-1 rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] ${
                active ? 'text-[#1D4ED8]' : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              <div className="relative">
                <Icon className={`w-[21px] h-[21px] ${active ? 'stroke-[2.3]' : 'stroke-[1.8]'}`} />
                {id === 'Cart' && (
                  <span
                    aria-label={`${cartCount} items in cart`}
                    className={`absolute -top-1.5 -right-2.5 min-w-[17px] h-[17px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center tabular-nums text-white ${
                      cartCount > 0 ? 'bg-[#1D4ED8]' : 'bg-[#94A3B8]'
                    }`}
                  >
                    {cartCount}
                  </span>
                )}
              </div>
              <span className={`text-[11px] leading-none ${active ? 'font-bold' : 'font-medium'}`}>
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
