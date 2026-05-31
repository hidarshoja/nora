

import {
  HiHome,
  HiShoppingBag,
  HiCube,
  HiUsers,
  HiSquares2X2,
  HiNewspaper,
  HiChatBubbleLeftRight,
  HiQuestionMarkCircle,
  HiCog6Tooth,
  HiUser,
} from "react-icons/hi2";

export const navigation = [
  { name: "صفحه اصلی", href: "/admin/dashboard/home", icon: HiHome },
  { name: "سفارشات", href: "/admin/dashboard/orders", icon: HiShoppingBag },
  { name: "محصولات", href: "/admin/dashboard/products", icon: HiCube },
  { name: "کاربران", href: "/admin/dashboard/users", icon: HiUsers },
  { name: "دسته بندی", href: "/admin/dashboard/category", icon: HiSquares2X2 },
  { name: "وبلاگ", href: "/admin/dashboard/blogAdmin", icon: HiNewspaper },
  { name: "کامنت ها", href: "/admin/dashboard/commentsAdmin", icon: HiChatBubbleLeftRight },
  { name: "سوالات و اطلاعیه", href: "/admin/dashboard/content", icon: HiQuestionMarkCircle },
  { name: "تنظیمات", href: "/admin/dashboard/settings", icon: HiCog6Tooth },
  { name: "پروفایل", href: "/admin/dashboard/profile", icon: HiUser },
];
