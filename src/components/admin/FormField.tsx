"use client";
import React from "react";

interface FormFieldProps {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
}

export function FormField({ label, hint, error, required, children }: FormFieldProps) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">
        {label} {required && <span className="text-red-400">*</span>}
      </label>
      {hint && <p className="text-[10px] text-slate-500">{hint}</p>}
      {children}
      {error && <p className="text-[10px] text-red-400 mt-1">{error}</p>}
    </div>
  );
}

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
}

export function Input({ error, className = "", ...props }: InputProps) {
  return (
    <input
      {...props}
      className={`w-full px-4 py-2.5 rounded-xl bg-slate-900/70 border text-white text-sm focus:outline-none focus:ring-1 transition-colors placeholder-slate-600 ${
        error
          ? "border-red-500/30 focus:ring-red-500/30"
          : "border-white/5 focus:ring-indigo-500/30 focus:border-indigo-500/30"
      } ${className}`}
    />
  );
}

interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean;
}

export function TextArea({ error, className = "", ...props }: TextAreaProps) {
  return (
    <textarea
      {...props}
      className={`w-full px-4 py-2.5 rounded-xl bg-slate-900/70 border text-white text-sm focus:outline-none focus:ring-1 transition-colors placeholder-slate-600 leading-relaxed ${
        error
          ? "border-red-500/30 focus:ring-red-500/30"
          : "border-white/5 focus:ring-indigo-500/30 focus:border-indigo-500/30"
      } ${className}`}
    />
  );
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: boolean;
}

export function Select({ error, className = "", children, ...props }: SelectProps) {
  return (
    <select
      {...props}
      className={`w-full px-4 py-2.5 rounded-xl bg-slate-900/70 border text-white text-sm focus:outline-none focus:ring-1 transition-colors cursor-pointer ${
        error
          ? "border-red-500/30 focus:ring-red-500/30"
          : "border-white/5 focus:ring-indigo-500/30 focus:border-indigo-500/30"
      } ${className}`}
    >
      {children}
    </select>
  );
}
