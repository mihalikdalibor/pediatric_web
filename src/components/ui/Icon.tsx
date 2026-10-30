import {
  Shield, ShieldCheck, Star, Users, Stethoscope, Baby, Syringe, Activity,
  ClipboardCheck, FileText, Smile, Clock, Heart, HeartPulse, HeartHandshake,
  CalendarCheck, MessageCircleHeart, Phone, Mail, MapPin, ArrowRight, ArrowUpRight,
  ChevronDown, Menu, X, Sparkles, Bell, Info, AlertTriangle, Zap, CreditCard,
  CheckCircle2, Check, Award, Hospital, Send, Navigation, Leaf, BookOpen,
  type LucideProps,
} from "lucide-react";

const MAP = {
  shield: Shield, shieldCheck: ShieldCheck, star: Star, users: Users,
  stethoscope: Stethoscope, baby: Baby, syringe: Syringe, activity: Activity,
  clipboardCheck: ClipboardCheck, fileText: FileText, smile: Smile, clock: Clock,
  heart: Heart, heartPulse: HeartPulse, heartHandshake: HeartHandshake,
  calendarCheck: CalendarCheck, messageHeart: MessageCircleHeart, phone: Phone,
  mail: Mail, mapPin: MapPin, arrowRight: ArrowRight, arrowUpRight: ArrowUpRight,
  chevronDown: ChevronDown, menu: Menu, x: X, sparkles: Sparkles, bell: Bell,
  info: Info, alertTriangle: AlertTriangle, zap: Zap, creditCard: CreditCard,
  checkCircle: CheckCircle2, check: Check, award: Award, hospital: Hospital,
  send: Send, navigation: Navigation, leaf: Leaf, bookOpen: BookOpen,
} as const;

export type IconName = keyof typeof MAP;

export function Icon({ name, ...props }: { name: IconName } & LucideProps) {
  const Cmp = MAP[name] ?? Heart;
  return <Cmp {...props} />;
}
