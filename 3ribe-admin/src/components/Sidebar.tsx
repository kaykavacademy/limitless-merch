'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, ClipboardList, Package, Shield, LogOut } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  if (pathname === '/login') return null;

  const navigation = [
    { name: 'Overview', href: '/', icon: LayoutDashboard },
    { name: 'Orders', href: '/orders', icon: ClipboardList },
    { name: 'Inventory', href: '/inventory', icon: Package },
  ];

  return (
    <aside className="w-64 bg-background border-r border-foreground/5 h-screen sticky top-0 flex flex-col shrink-0">
      {/* Brand Header */}
      <div className="px-6 py-8 flex items-center gap-3 border-b border-foreground/5 bg-background">
        <div className="w-8 h-8 bg-foreground flex items-center justify-center text-background">
          <Shield className="w-4 h-4" />
        </div>
        <div className="flex flex-col">
          <span className="text-sm tracking-[0.2em] font-semibold text-foreground uppercase">
            3ribe Admin
          </span>
          <span className="text-[9px] tracking-[0.2em] text-foreground/40 uppercase mt-0.5">
            Store Controller
          </span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-8 flex flex-col gap-1.5">
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 text-xs tracking-wider uppercase font-medium transition-all duration-300 ${
                isActive
                  ? 'bg-foreground text-background font-semibold'
                  : 'text-foreground/60 hover:text-foreground hover:bg-foreground/5'
              }`}
            >
              <Icon className="w-4 h-4 stroke-[1.5]" />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer / System Status */}
      <div className="p-6 border-t border-foreground/5 flex flex-col gap-4">
        <button
          onClick={async () => {
            await supabase.auth.signOut();
          }}
          className="flex items-center gap-3 px-4 py-2 w-full text-xs tracking-wider uppercase font-medium text-red-500/80 hover:text-red-500 hover:bg-red-500/10 transition-all duration-300"
        >
          <LogOut className="w-4 h-4 stroke-[1.5]" />
          <span>Log Out</span>
        </button>
        <div className="text-[9px] tracking-widest text-foreground/30 uppercase font-light px-4">
          System Active / v1.0.0
        </div>
      </div>
    </aside>
  );
}
