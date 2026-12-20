import { SidebarContent } from './SidebarContent';

export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-50 hidden w-[264px] border-r border-white/[0.07] bg-[#0B0D12] lg:block">
      <SidebarContent />
    </aside>
  );
}
