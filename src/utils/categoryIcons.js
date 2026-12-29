import {
  Smartphone,
  Laptop,
  Tablet,
  Cable,
  Headphones,
  Watch,
  Gamepad2,
  LayoutGrid,
} from "lucide-react";

const categoryIcons = {
  smartphones: Smartphone,
  laptops: Laptop,
  tablets: Tablet,
  "mobile-accessories": Cable,
  audio: Headphones,
  smartwatches: Watch,
  gaming: Gamepad2,
};

export function getCategoryIcon(slug) {
  return categoryIcons[slug] || LayoutGrid;
}