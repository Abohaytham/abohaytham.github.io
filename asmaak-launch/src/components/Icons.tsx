import React from "react";

/** أيقونات خطية مرسومة يدويًا بنفس سماكة خط الاتصال */
export const Check: React.FC<{ size: number; color: string; draw?: number; width?: number }> = ({
  size,
  color,
  draw = 1,
  width = 4,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path
      d="M5 12.5 L10 17 L19 7.5"
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      pathLength={1}
      strokeDasharray={1}
      strokeDashoffset={1 - draw}
    />
  </svg>
);

export const Plus: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d="M12 5 V19 M5 12 H19" stroke={color} strokeWidth={3} strokeLinecap="round" />
  </svg>
);
