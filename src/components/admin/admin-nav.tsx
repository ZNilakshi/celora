"use client";

import { usePathname } from "next/navigation";
import { SideMenu } from "@/components/ui/side-menu";

export type ToDo = { payments: number; designs: number; albums: number; messages: number };

export function AdminNav({ todo }: { todo: ToDo }) {
  const path = usePathname();
  const items = [
    { href: "/admin", label: "Overview", text: "Everything at a glance" },
    { href: "/admin/orders", label: "Payments", text: "Bank slips to check", count: todo.payments },
    { href: "/admin/designs", label: "Designs", text: "Custom invitations", count: todo.designs },
    { href: "/admin/albums", label: "Photo websites", text: "Requests and progress", count: todo.albums },
    { href: "/admin/customers", label: "Customers", text: "Accounts" },
    { href: "/admin/messages", label: "Messages", text: "Questions and ideas", count: todo.messages },
    { href: "/admin/settings", label: "Bank details", text: "Shown when customers pay" },
  ];
  return <SideMenu label="Admin" title="Admin" items={items} current={items.findLast(({ href }) => (href === "/admin" ? path === href : path.startsWith(href)))?.href ?? ""} />;
}
