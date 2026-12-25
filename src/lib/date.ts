export const showDate = (value: string) =>
  new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).format(new Date(value));
export const weeksUntil = (date: string) => Math.max(0, (new Date(date).getTime() - Date.now()) / 604_800_000);
