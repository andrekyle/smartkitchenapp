/**
 * This file serves as a central export for all phosphor icons used in the application.
 * Instead of importing icons directly from @phosphor-icons/react in components,
 * import them from this file to ensure consistent rendering.
 */

import * as PhosphorIcons from "@phosphor-icons/react";
import React from "react";

// Custom calendar component using emoji
export const CalendarBlank: React.FC<{ className?: string; size?: number }> = (props) => {
  return <span className={props.className} style={{ fontSize: props.size ? `${props.size}px` : 'inherit' }}>📅</span>;
};

// Re-export all icons from PhosphorIcons
export const {
  Warning,
  MagnifyingGlass,
  PencilSimple,
  ChartLineUp,
  CurrencyCircleDollar,
  // CalendarBlank - using custom emoji component instead
  House,
  Package,
  ChefHat,
  Gear,
  CheckCircle,
  Eye,
  Clock,
  Plus,
  Question,
  ArrowClockwise,
  Calculator,
  Trash,
  TrashSimple,
  Lightbulb,
  Users,
  Sparkle,
  BookOpen,
  PiggyBank,
  Copy,
  FloppyDisk,
  // Added chat-related icons
  ChatCircle,
  ChatCircleText,
  ChatCircleDots,
  PaperPlaneTilt,
  PaperPlane,
  PaperPlaneRight,
  Robot,
  AndroidLogo,
  Brain,
  Person,
  SpinnerGap,
  Spinner,
  SpinnerBall,
  X,
  // Cloud-related icons
  CloudArrowDown,
  CloudArrowUp,
  Memory,
  FloppyDiskBack,
  // Food icons for chatbot responses
  Carrot,
  Fish,
  FishSimple,
  Hamburger,
  Egg,
  EggCrack,
  CookingPot,
  Coffee,
  CoffeeBean,
  Pizza,
  BowlFood,
  Bread,
  Cake,
  Cookie,
  Orange,
  OrangeSlice,
  Pepper,
  BeerBottle,
  BeerStein,
  BowlSteam,
  TeaBag,
  SprayBottle,
  Wine,
  Popcorn
} = PhosphorIcons;

// Add any additional icons as needed
