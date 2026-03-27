"use client";

import { Church, Menu } from "lucide-react";

interface HeaderProps {
  onToggleSidebar: () => void;
}

export default function Header({ onToggleSidebar }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 flex h-14 items-center gap-3 border-b border-border bg-white px-4">
      <button
        onClick={onToggleSidebar}
        className="rounded-md p-1.5 hover:bg-muted lg:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>
      <div className="flex items-center gap-2">
        <Church className="h-6 w-6 text-primary" />
        <h1 className="text-lg font-bold tracking-tight">목회계획 에이전트</h1>
      </div>
    </header>
  );
}
