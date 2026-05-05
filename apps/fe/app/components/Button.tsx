"use client";
interface ButtonProps {
  theme: "regular" | "dark";
  size: "small" | "medium" | "large" | "huge";
  mention: string;
  onClickHandler?: React.MouseEventHandler<HTMLButtonElement>;
}

export default function Button({ theme, size, mention, onClickHandler }: ButtonProps) {
  const themeClass =
    theme === "dark"
      ? "bg-black text-slate-700 border border-slate-700 hover:border-[#1651b8] hover:text-[#1651b8] hover:shadow-xl/30"
      : "bg-[#123d87] text-black hover:bg-[#1651b8] hover:shadow-xl/30";
  const sizeClass =
    size === "small"
      ? "mx-1 py-1 px-2 text-[8px]"
      : size === "medium"
        ? "mx-2 py-2 px-4 text-[10px]"
        : size === "large"
          ? "mx-4 py-3 px-8 text-[14px]"
          : "mx-6 py-4 px-12 text-[18px]";
  return (
    <button
      className={`font-semibold ${themeClass} ${sizeClass} transition-colors duration-200 rounded-xl cursor-pointer`}
      onClick={onClickHandler}
    >
      {mention}
    </button>
  );
}
