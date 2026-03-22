import React, { useState } from "react";

export const Tabs = ({ children, defaultValue, onValueChange, className }) => {
  const [active, setActive] = useState(defaultValue);

  const handleChange = (val) => {
    setActive(val);
    onValueChange?.(val);
  };

  return (
    <div className={className}>
      {React.Children.map(children, (child) =>
        React.cloneElement(child, { active, onChange: handleChange })
      )}
    </div>
  );
};

export const TabsList = ({ children, className }) => (
  <div
    className={`inline-flex h-10 items-center justify-center rounded-md bg-muted p-1 text-muted-foreground ${className}`}
  >
    {children}
  </div>
);

export const TabsTrigger = ({ value, active, onChange = () => {}, children }) => (
  <button
    onClick={() => onChange(value)}
    className={`inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium 
      ring-offset-background transition-all focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 
      disabled:pointer-events-none disabled:opacity-50 
      ${active === value ? "bg-background text-foreground shadow-sm" : ""}`}
  >
    {children}
  </button>
);

export const TabsContent = ({ value, active, children, className }) => {
  if (active !== value) return null;
  return <div className={`mt-2 ${className}`}>{children}</div>;
};