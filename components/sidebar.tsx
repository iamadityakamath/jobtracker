"use client"

import { cn } from "@/lib/utils"
import { Briefcase, FileText, Plus, User, Home as HomeIcon } from "lucide-react"
import { useRouter, usePathname } from "next/navigation";

export function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const menuItems = [
    {
      id: "home",
      label: "Home",
      icon: HomeIcon,
      href: "/",
    },
    {
      id: "new-postings",
      label: "New Job Postings",
      icon: Plus,
      href: "/new-job-postings",
    },
    {
      id: "applications",
      label: "Job Applications",
      icon: Briefcase,
      href: "/applications",
    },
    {
      id: "resume",
      label: "Resume Maker",
      icon: FileText,
      href: "/resume",
    },
    {
      id: "resume-content-manager",
      label: "Resume Content Manager",
      icon: FileText,
      href: "/resume-content-manager",
    },
    {
      id: "resume-analyzer",
      label: "Resume Analyzer",
      icon: FileText,
      href: "/resume-analyzer",
    },
  ];

  return (
    <div className="w-64 bg-black text-white flex flex-col">
      <div className="p-6 border-b border-gray-800">
        <div className="flex items-center space-x-2">
          <User className="h-8 w-8" />
          <h1 className="text-xl font-bold">Job Tracker</h1>
        </div>
      </div>

      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href;
            return (
              <li key={item.id}>
                <button
                  onClick={() => router.push(item.href)}
                  className={cn(
                    "w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-left transition-colors",
                    isActive
                      ? "bg-white text-black"
                      : "text-gray-300 hover:bg-gray-800 hover:text-white"
                  )}
                >
                  <Icon className="h-5 w-5" />
                  <span className="font-medium">{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
