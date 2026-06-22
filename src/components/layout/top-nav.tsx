"use client";

import * as React from "react";
import Link from "next/link";
import { Bell, LogOut, Menu, Moon, Search, Settings, Sun, UserRound } from "lucide-react";
import { useTheme } from "next-themes";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";
import { getInitials } from "@/lib/utils";
import { useAuthStore, useNotificationStore, useUiStore } from "@/store";

export function TopNav() {
  const { resolvedTheme, setTheme } = useTheme();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const notifications = useNotificationStore((state) => state.notifications);
  const setMobileNavOpen = useUiStore((state) => state.setMobileNavOpen);
  const setCommandPaletteOpen = useUiStore((state) => state.setCommandPaletteOpen);
  const [notificationsOpen, setNotificationsOpen] = React.useState(false);
  const [profileOpen, setProfileOpen] = React.useState(false);

  const isDark = resolvedTheme === "dark";
  const notificationItems =
    notifications.length > 0
      ? notifications
      : [
          {
            id: "budget",
            title: "Budget agent",
            description: "Kyoto hotel spend is still within target."
          },
          {
            id: "risk",
            title: "Risk agent",
            description: "Day 3 has a light rain fallback ready."
          }
        ];

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-background/85 px-4 backdrop-blur md:px-6">
      <Button
        aria-label="Open navigation"
        className="lg:hidden"
        onClick={() => setMobileNavOpen(true)}
        size="icon"
        type="button"
        variant="ghost"
      >
        <Menu className="h-5 w-5" />
      </Button>

      <button
        className="focus-ring hidden h-10 min-w-72 items-center gap-3 rounded-md border bg-card px-3 text-left text-sm text-muted-foreground shadow-sm md:flex"
        onClick={() => setCommandPaletteOpen(true)}
        type="button"
      >
        <Search className="h-4 w-4" aria-hidden="true" />
        <span className="flex-1">Search trips and actions</span>
        <kbd className="rounded border bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
          Ctrl K
        </kbd>
      </button>

      <div className="ml-auto flex items-center gap-2">
        <div className="relative">
          <Tooltip content="Notifications">
            <Button
              aria-expanded={notificationsOpen}
              aria-label="Open notifications"
              className="relative"
              onClick={() => {
                setNotificationsOpen((open) => !open);
                setProfileOpen(false);
              }}
              size="icon"
              type="button"
              variant="ghost"
            >
              <Bell className="h-5 w-5" />
              {notificationItems.length > 0 ? (
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-destructive" />
              ) : null}
            </Button>
          </Tooltip>
          {notificationsOpen ? (
            <div className="absolute right-0 top-12 z-50 w-[calc(100vw-2rem)] max-w-sm rounded-lg border bg-popover p-2 text-popover-foreground shadow-xl">
              <div className="px-3 py-2">
                <p className="text-sm font-medium">Notification Center</p>
                <p className="text-xs text-muted-foreground">Agent updates and alerts</p>
              </div>
              <div className="grid gap-1">
                {notificationItems.map((notification) => (
                  <div
                    className="rounded-md px-3 py-2 text-sm hover:bg-secondary"
                    key={notification.id}
                  >
                    <p className="font-medium">{notification.title}</p>
                    <p className="mt-1 text-xs leading-5 text-muted-foreground">
                      {notification.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
        <Tooltip content={isDark ? "Switch to light mode" : "Switch to dark mode"}>
          <Button
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            onClick={() => setTheme(isDark ? "light" : "dark")}
            size="icon"
            type="button"
            variant="ghost"
          >
            {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>
        </Tooltip>
        <div className="relative">
          <button
            aria-expanded={profileOpen}
            aria-label="Open profile menu"
            className="focus-ring rounded-full"
            onClick={() => {
              setProfileOpen((open) => !open);
              setNotificationsOpen(false);
            }}
            type="button"
          >
            <Avatar>
              <AvatarFallback>{getInitials(user?.name)}</AvatarFallback>
            </Avatar>
          </button>
          {profileOpen ? (
            <div className="absolute right-0 top-12 z-50 w-64 rounded-lg border bg-popover p-2 text-popover-foreground shadow-xl">
              <div className="px-3 py-2">
                <p className="text-sm font-medium">{user?.name ?? "Trao User"}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {user?.email ?? "planner@trao.ai"}
                </p>
              </div>
              <Link
                className="focus-ring flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-secondary"
                href="/profile"
                onClick={() => setProfileOpen(false)}
              >
                <UserRound className="h-4 w-4" aria-hidden="true" />
                Profile
              </Link>
              <Link
                className="focus-ring flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-secondary"
                href="/settings"
                onClick={() => setProfileOpen(false)}
              >
                <Settings className="h-4 w-4" aria-hidden="true" />
                Settings
              </Link>
              <button
                className="focus-ring flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-destructive hover:bg-secondary"
                onClick={() => logout({ redirectTo: "/login" })}
                type="button"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Sign out
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
