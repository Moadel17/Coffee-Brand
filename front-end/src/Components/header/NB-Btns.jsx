import { FaShop } from "react-icons/fa6";
import { IoHome, IoInformationCircle } from "react-icons/io5";
import { MdAddIcCall, MdPlace } from "react-icons/md";

export const Btns = [
  { id: 1, text: "Home", href: "/" },
  { id: 2, text: "Shop", href: "/shop" },
  { id: 4, text: "Our Places", href: "/places" },
  { id: 5, text: "Contact Us", href: "/contact" },
  { id: 6, text: "About", href: "/about" },
];

export const SideBtns = [
  { id: 1, icon: <IoHome />, name: "Home", href: "/" },
  { id: 2, icon: <FaShop />, name: "Shop", href: "/shop" },
  { id: 4, icon: <MdPlace />, name: "Our Places", href: "/places" },
  { id: 5, icon: <MdAddIcCall />, name: "Contact Us", href: "/contact" },
  { id: 6, icon: <IoInformationCircle />, name: "About", href: "/about" },
];
