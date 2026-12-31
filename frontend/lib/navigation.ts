import { Award, BookOpen, Bot, Calendar, Code, FileText, Flame, HelpCircle, LayoutDashboard, Map, Target, UserCheck, Video } from "lucide-react";

export const navigation = [
  { label: "Workspace", items: [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "360° Readiness", href: "/readiness", icon: Award },
    { label: "AI Career Coach", href: "/coach", icon: Bot },
    { label: "Preparation Roadmap", href: "/roadmap", icon: Map },
  ] },
  { label: "Practice", items: [
    { label: "Interview Arena", href: "/arena", icon: Video },
    { label: "Coding IDE", href: "/coding", icon: Code },
    { label: "Question Bank", href: "/questions", icon: HelpCircle },
    { label: "Material Vault", href: "/vault", icon: BookOpen },
    { label: "Daily Challenge", href: "/daily", icon: Flame },
  ] },
  { label: "Career tools", items: [
    { label: "Resume & ATS", href: "/resume", icon: FileText },
    { label: "ATS Optimizer", href: "/ats", icon: Target },
    { label: "Mentor Marketplace", href: "/mentors", icon: UserCheck },
    { label: "My Sessions", href: "/sessions", icon: Calendar },
  ] },
];

export const allNavigation = navigation.flatMap(group => group.items);
export const isRouteActive = (path: string, href: string) => path === href || path.startsWith(href + "/");
