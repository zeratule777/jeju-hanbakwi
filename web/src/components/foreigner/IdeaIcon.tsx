// 아이디어 데이터의 아이콘 이름(IconKey)을 실제 아이콘으로 바꿉니다.
import { Compass, Languages, MessageCircle, Signpost, TriangleAlert, Utensils, type LucideIcon } from "lucide-react";
import type { IconKey } from "@/lib/foreignerIdeas";

const ICONS: Record<IconKey, LucideIcon> = {
  show: Languages,
  menu: Utensils,
  phrase: MessageCircle,
  zones: Compass,
  landmark: Signpost,
  safety: TriangleAlert,
};

export function IdeaIcon({ name, size = 22 }: { name: IconKey; size?: number }) {
  const Icon = ICONS[name];
  return <Icon size={size} aria-hidden="true" />;
}
