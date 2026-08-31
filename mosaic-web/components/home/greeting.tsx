"use client";

export function HomeGreeting() {
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" :
    hour < 17 ? "Good afternoon" :
    "Good evening";

  return (
    <p className="text-[13px] font-medium text-muted-foreground tracking-wide">
      {greeting}.
    </p>
  );
}
