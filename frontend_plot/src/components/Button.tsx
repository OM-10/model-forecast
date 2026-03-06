import type { LucideIcon } from "lucide-react";
import React from "react";
import { NavLink } from "react-router";


type ColorScheme = "default" | "primary" | "tertiary" | "outline";

const buttonStyles: Readonly<Record<ColorScheme, string>> = {
  default: "text-gray-900 border-none bg-gray-100 hover:bg-gray-200 active:bg-gray-300 disabled:text-gray-700 disabled:bg-gray-400 disabled:hover:bg-gray-400 disabled:active:bg-gray-400 focus-visible:outline-gray-100",
  primary: "text-white border-none bg-sky-700 hover:bg-sky-800 active:bg-sky-900 disabled:text-gray-600 disabled:bg-gray-400 disabled:hover:bg-gray-400 disabled:active:bg-gray-400 focus-visible:outline-sky-700",
  tertiary: "text-white border-none bg-rose-600 hover:bg-rose-700 active:bg-rose-800 disabled:text-gray-200 disabled:bg-rose-400 disabled:hover:bg-rose-400 disabled:active:bg-rose-400 focus-visible:outline-rose-600",
  outline: "text-gray-900 bg-gray-100 border border-gray-400 hover:bg-gray-200 active:bg-gray-300 disabled:text-gray-700 disabled:bg-gray-400 disabled:hover:bg-gray-400 disabled:active:bg-gray-400 focus-visible:outline-gray-400",
};

type ModalAriaProps = Pick<React.AriaAttributes, "aria-haspopup" | "aria-controls" | "aria-expanded">;

type ClickEvent = React.MouseEvent<HTMLButtonElement>;
type OnClick = ((event: ClickEvent) => void) | ((event: ClickEvent) => Promise<void>);

interface ButtonProps extends ModalAriaProps {
  id?: string;
  text: string;
  Icon?: LucideIcon;
  working?: boolean;
  disabled?: boolean;
  tooltip?: string;
  shimmering?: boolean;
  onClick?: OnClick;
  className?: string;
  colorScheme?: ColorScheme;
}

function cursorClasses(disabled: boolean, working: boolean): string {
  return disabled ? "cursor-not-allowed" : working ? "cursor-wait" : "cursor-pointer";
}

function useButtonWorker(onClick?: OnClick): [boolean, OnClick] {
  const [working, setWorking] = React.useState<boolean>(false);
  const onClickInternal = React.useCallback<OnClick>(async (e) => {
    if (onClick === undefined) {
      return;
    }
    try {
      setWorking(true);
      const returnValue = onClick(e);
      if (returnValue instanceof Promise) {
        await returnValue;
      }
    } finally {
      setWorking(false);
    }
  }, [onClick]);
  return [working, onClickInternal];
}

export function TextButton({ text, Icon, disabled = false, working = false, tooltip, shimmering, onClick, className, colorScheme = "default", ...forButton }: ButtonProps) {
  const [workingInternal, onClickInternal] = useButtonWorker(onClick);
  const colorClasses = buttonStyles[colorScheme];
  const shimmerClasses = shimmering ? "anim-shimmering" : "";
  const cursor = cursorClasses(disabled, working || workingInternal);
  return (
    <button type="button" title={tooltip} disabled={disabled || working || workingInternal} onClick={onClickInternal} {...forButton}
      className={`w-fit flex flex-row gap-2 px-3 py-1.5 rounded-sm
        justify-center items-center transition-colors duration-100
        outline-2 outline-offset-2 outline-transparent overflow-hidden
        ${cursor} ${colorClasses} ${shimmerClasses} ${className}`}
    >
      {Icon && <Icon size={16} />}
      <span>{text}</span>
    </button>
  );
}

export function DefaultButton(props: ButtonProps) {
  return <TextButton colorScheme="default" {...props} />;
}

export function PrimaryButton(props: ButtonProps) {
  return <TextButton colorScheme="primary" {...props} />;
}

export function TertiaryButton(props: ButtonProps) {
  return <TextButton colorScheme="tertiary" {...props} />;
}

interface NavButtonProps {
  id?: string;
  text: string;
  to: string;
  Icon?: LucideIcon;
  disabled?: boolean;
  className?: string;
  colorScheme?: ColorScheme;
}

export function NavButton({ id, text, to, Icon, disabled = false, colorScheme = "default", className }: NavButtonProps) {
  const colorClasses = buttonStyles[colorScheme];
  const cursor = cursorClasses(disabled, false);
  return (
    <NavLink to={to} id={id}
      className={`w-fit flex flex-row gap-2 px-3 py-1.5 rounded-sm
        justify-center items-center transition-colors duration-100
        outline-2 outline-offset-2 outline-transparent overflow-hidden
        ${cursor} ${colorClasses} ${className}`}
    >
      {Icon && <Icon className="w-4 h-4" />}
      <span>{text}</span>
    </NavLink>
  );
}

export function DefaultNavButton(props: NavButtonProps) {
  return <NavButton colorScheme="default" {...props} />;
}

interface IconButtonProps extends ModalAriaProps {
  id?: string;
  Icon: LucideIcon;
  altText: string;
  disabled?: boolean;
  working?: boolean;
  tooltip?: string;
  onClick?: OnClick;
  className?: string;
}

export function IconButton({ Icon, altText, disabled = false, working = false, tooltip, onClick, className, ...forButton }: IconButtonProps) {
  const [workingInternal, onClickInternal] = useButtonWorker(onClick);
  const colorClasses = `text-gray-900 bg-transparent hover:bg-gray-200 active:bg-gray-300 focus-visible:outline-gray-400
    disabled:text-gray-700 disabled:hover:bg-gray-400 disabled:active:bg-gray-400`;
  return (
    <button type="button" aria-label={altText} title={tooltip ?? altText}
      disabled={disabled || working || workingInternal} onClick={onClickInternal} {...forButton}
      className={`w-fit p-3 border-none rounded-full
        transition-colors duration-100 outline-2 outline-offset-2 outline-transparent overflow-hidden
        ${cursorClasses(disabled, working || workingInternal)} ${colorClasses} ${className}`}
    >
      <Icon size={21} />
    </button>
  );
}
