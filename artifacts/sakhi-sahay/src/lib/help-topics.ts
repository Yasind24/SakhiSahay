import {
  Baby,
  Brain,
  HeartPulse,
  House,
  Laptop,
  Scale,
  ShieldCheck,
  CircleHelp,
} from "lucide-react";

export const topics = [
  { id: "medical", icon: HeartPulse },
  { id: "police", icon: ShieldCheck },
  { id: "legal", icon: Scale },
  { id: "counselling", icon: Brain },
  { id: "shelter", icon: House },
  { id: "child", icon: Baby },
  { id: "cyber", icon: Laptop },
  { id: "unsure", icon: CircleHelp },
] as const;
export type NeedId = (typeof topics)[number]["id"];
