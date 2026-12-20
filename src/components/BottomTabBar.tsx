import React from 'react';
import { Home, Package, Search, User } from 'lucide-react';
import { STORE_STRINGS, StoreLang } from '../i18n/storeStrings';

export type MainTab = 'home' | 'search' | 'orders' | 'account';

interface BottomTabBarProps {
  activeTab: MainTab;
  language: StoreLang;
  onSelectTab: (tab: MainTab) => void;
}

export const BottomTabBar: React.FC<BottomTabBarProps> = React.memo(
  ({ activeTab, language, onSelectTab }) => {
    const t = STORE_STRINGS[language];

    const tabs: {
      id: MainTab;
      label: string;
      icon: React.ComponentType<{ className?: string }>;
    }[] = [
      { id: 'home', label: t.navHome, icon: Home },
      { id: 'search', label: t.navSearch, icon: Search },
      { id: 'orders', label: t.navOrders, icon: Package },
      { id: 'account', label: t.navAccount, icon: User },
    ];

    const activeIndex = Math.max(
      0,
      tabs.findIndex((item) => item.id === activeTab)
    );

    return (
      <nav
        aria-label={language === 'hi' ? 'नीचे का नेविगेशन' : 'Bottom navigation'}
        className="fixed bottom-0 left-0 right-0 z-40 bg-[#FAF7F2] border-t border-[#E5DDD0]"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="relative max-w-lg mx-auto h-12 grid grid-cols-4 items-center px-1">
          {/* GPU-composited sliding active indicator using transform */}
          <span
            aria-hidden="true"
            className="absolute top-0 left-0 h-[2.5px] w-1/4 px-4 transition-transform duration-200 ease-out pointer-events-none will-change-transform"
            style={{ transform: `translateX(${activeIndex * 100}%)` }}
          >
            <span className="block w-full h-full rounded-b-full bg-[#9E4B23]" />
          </span>

          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                aria-current={active ? 'page' : undefined}
                className="relative min-h-[40px] h-11 flex items-center justify-center px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#9E4B23] rounded-xl"
              >
                <span
                  className={`w-full max-w-[78px] py-1 rounded-lg flex flex-col items-center justify-center gap-0.5 transition-colors duration-150 ${
                    active
                      ? 'bg-[#FDE8D2]/75 text-[#9E4B23]'
                      : 'text-[#6A5B4E] hover:text-[#2C241E]'
                  }`}
                >
                  <Icon
                    className={`w-[17px] h-[17px] ${active ? 'stroke-[2.3]' : 'stroke-[1.9]'}`}
                  />
                  <span
                    className={`text-[10.5px] leading-none whitespace-nowrap ${
                      active ? 'font-bold' : 'font-medium'
                    }`}
                  >
                    {tab.label}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    );
  }
);
