import { Info, type LucideIcon, OctagonAlert, TriangleAlert } from "lucide-react";

export type AlertTheme = "info" | "warning" | "error";

const themeColor: Record<AlertTheme, string> = {
  "info": "border-gray-400 bg-gray-200 text-gray-900",
  "warning": "border-yellow-500 bg-yellow-200 text-gray-900",
  "error": "border-rose-800 bg-rose-600 text-white",
};

const themeIcon: Record<AlertTheme, LucideIcon> = {
  "info": Info,
  "warning": TriangleAlert,
  "error": OctagonAlert,
};

export interface AlertProps {
  message: string;
  theme: AlertTheme;
  Icon?: LucideIcon | "none";
}

export default function Alert({ message, theme, Icon }: AlertProps) {
  const IconClass = Icon === "none" ? undefined : (
    Icon ?? themeIcon[theme]
  );
  return (
    <div className={`w-auto flex items-center px-4 py-3 border-1 rounded-md shadow-md ${themeColor[theme]}`}>
      {IconClass && <IconClass size={24} className="mr-4 grow-0 shrink-0" />}
      <span className="font-bold">{message}</span>
    </div>
  );
}
