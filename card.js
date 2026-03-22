import React from "react";

// Base Card wrapper
export const Card = ({ children, className = "" }) => (
  <div
    className={`rounded-lg border bg-white text-slate-900 shadow-md ${className}`}
  >
    {children}
  </div>
);

// Header section
export const CardHeader = ({ children, className = "" }) => (
  <div className={`flex flex-col space-y-2 p-6 border-b ${className}`}>
    {children}
  </div>
);

// Title
export const CardTitle = ({ children, className = "" }) => (
  <h3
    className={`text-xl font-bold leading-tight tracking-tight ${className}`}
  >
    {children}
  </h3>
);

// Description
export const CardDescription = ({ children, className = "" }) => (
  <p className={`text-sm text-slate-500 ${className}`}>{children}</p>
);

// Content section
export const CardContent = ({ children, className = "" }) => (
  <div className={`p-6 ${className}`}>{children}</div>
);