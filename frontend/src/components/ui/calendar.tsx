"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CalendarProps {
  className?: string;
  selected?: Date;
  onSelect?: (date: Date | undefined) => void;
  disabled?: (date: Date) => boolean;
}

export function Calendar({
  className,
  selected,
  onSelect,
  disabled,
}: CalendarProps) {
  const [currentMonth, setCurrentMonth] = React.useState<Date>(() => selected || new Date());

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const handlePrevMonth = () => {
    setCurrentMonth(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(year, month + 1, 1));
  };

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  // Get total days in month
  const totalDays = new Date(year, month + 1, 0).getDate();
  // Get starting day index (0 = Sun, 6 = Sat)
  const startDayIndex = new Date(year, month, 1).getDay();

  const days: (Date | null)[] = [];
  
  // Fill leading empty spots
  for (let i = 0; i < startDayIndex; i++) {
    days.push(null);
  }

  // Fill actual month days
  for (let i = 1; i <= totalDays; i++) {
    days.push(new Date(year, month, i));
  }

  const handleDayClick = (day: Date) => {
    if (disabled && disabled(day)) return;
    if (onSelect) {
      // Toggle if already selected
      if (selected && selected.toDateString() === day.toDateString()) {
        onSelect(undefined);
      } else {
        onSelect(day);
      }
    }
  };

  const isToday = (day: Date) => {
    const today = new Date();
    return (
      day.getDate() === today.getDate() &&
      day.getMonth() === today.getMonth() &&
      day.getFullYear() === today.getFullYear()
    );
  };

  const isSelected = (day: Date) => {
    return selected ? selected.toDateString() === day.toDateString() : false;
  };

  const isDisabled = (day: Date) => {
    return disabled ? disabled(day) : false;
  };

  const weekdayNames = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

  return (
    <div className={cn("p-3 bg-slate-950 text-slate-100 rounded-md border border-slate-800 w-[276px]", className)}>
      <div className="flex justify-between items-center mb-4">
        <button
          onClick={handlePrevMonth}
          className="h-7 w-7 flex items-center justify-center rounded-md border border-slate-800 hover:bg-slate-850 text-slate-400 hover:text-white"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="text-sm font-semibold">
          {monthNames[month]} {year}
        </span>
        <button
          onClick={handleNextMonth}
          className="h-7 w-7 flex items-center justify-center rounded-md border border-slate-800 hover:bg-slate-850 text-slate-400 hover:text-white"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-slate-400 mb-2">
        {weekdayNames.map((name) => (
          <div key={name} className="h-8 flex items-center justify-center w-8">
            {name}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {days.map((day, idx) => {
          if (!day) {
            return <div key={`empty-${idx}`} className="h-8 w-8" />;
          }

          const selectedState = isSelected(day);
          const todayState = isToday(day);
          const disabledState = isDisabled(day);

          return (
            <button
              key={day.toDateString()}
              onClick={() => handleDayClick(day)}
              disabled={disabledState}
              className={cn(
                "h-8 w-8 text-xs flex items-center justify-center rounded-md transition-all",
                todayState && !selectedState && "border border-blue-500 text-blue-400 font-semibold",
                selectedState && "bg-blue-600 text-white font-semibold shadow shadow-glass-glow",
                !selectedState && !todayState && "hover:bg-slate-800 text-slate-300",
                disabledState && "opacity-30 cursor-not-allowed hover:bg-transparent"
              )}
            >
              {day.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default Calendar;
