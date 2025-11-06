import { Home, FileText, Settings, FolderOpen } from "lucide-react";
import { Link, useLocation } from "wouter";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";

const menuItems = [
  {
    title: "Dashboard",
    url: "/",
    icon: Home,
  },
  {
    title: "Notes Editor",
    url: "/editor",
    icon: FileText,
  },
  {
    title: "Generated Files",
    url: "/files",
    icon: FolderOpen,
  },
  {
    title: "Settings",
    url: "/settings",
    icon: Settings,
  },
];

export function AppSidebar() {
  const [location] = useLocation();

  return (
    <Sidebar>
      <SidebarContent>
        <SidebarGroup>
          <div className="flex flex-col items-center gap-3 px-4 py-4 mb-3 rounded-lg bg-gradient-to-br from-purple-50 via-violet-50 to-indigo-50 dark:from-purple-950/20 dark:via-violet-950/20 dark:to-indigo-950/20">
            <img 
              src="/cybaem-logo.png" 
              alt="Cybaem Tech" 
              className="w-full h-auto max-w-[120px] drop-shadow-sm"
              data-testid="img-sidebar-logo"
            />
            <div className="text-center">
              <h2 className="text-xl font-bold bg-gradient-to-r from-purple-700 via-violet-700 to-indigo-700 dark:from-purple-400 dark:via-violet-400 dark:to-indigo-400 bg-clip-text text-transparent tracking-wide">ReqGen</h2>
              <p className="text-xs text-sidebar-foreground/70 font-medium mt-1">Document Generator</p>
            </div>
          </div>
          <Separator className="mb-4 bg-gradient-to-r from-transparent via-purple-200 dark:via-purple-800 to-transparent" data-testid="separator-logo-menu" />
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={location === item.url}
                    data-testid={`link-${item.title.toLowerCase().replace(' ', '-')}`}
                  >
                    <Link href={item.url}>
                      <item.icon className="w-5 h-5" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
