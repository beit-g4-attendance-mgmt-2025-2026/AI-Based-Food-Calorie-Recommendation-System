'use client';

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import ROUTES from '@/routes';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { GridIcon } from './icons/GridIcon';
import { ClipboardIcon } from './icons/LogIcon';
import { UserIcon } from './icons/UserIcon';
import { WaterIcon } from './icons/WaterIcon';

const NavLinks = [
  {
    title: 'Dashboard',
    url: ROUTES.DASHBOARD,
    icon: GridIcon,
  },
  {
    title: 'Food Log',
    url: ROUTES.FOOD_LOG,
    icon: ClipboardIcon,
  },
  {
    title: 'Water Tracking',
    url: ROUTES.WATER_LOG,
    icon: WaterIcon,
  },
  {
    title: 'Profile',
    url: ROUTES.PROFILE('1'),
    icon: UserIcon,
  },
];

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname();

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <Link href="#" className="flex items-start flex-col  gap-2 p-1.5!">
              <span className="text-base font-semibold text-[#56da2b]">
                VitalityTrack
              </span>
            </Link>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent className="flex flex-col gap-2">
            <SidebarMenu className="gap-2">
              {NavLinks.map((navLink) => (
                <SidebarMenuItem key={navLink.title}>
                  {/* <SidebarMenuButton tooltip={item.title}> */}
                  <SidebarMenuButton
                    asChild
                    size={'lg'}
                    isActive={pathname === navLink.url}
                    className="hover:cursor-pointer [&>svg]:size-6 group-data-[collapsible=icon]:[&>svg]:ml-1"
                  >
                    <Link href={navLink.url}>
                      {navLink.icon && <navLink.icon />}
                      <span>{navLink.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter></SidebarFooter>
    </Sidebar>
  );
}
