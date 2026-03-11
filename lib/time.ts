export function formatRelativeTime(isoString: string, now = new Date()) {
  const timestamp = new Date(isoString).getTime();
  if (Number.isNaN(timestamp)) {
    return "just now";
  }

  const deltaMs = timestamp - now.getTime();
  const absSeconds = Math.round(Math.abs(deltaMs) / 1000);
  const formatter = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

  if (absSeconds < 60) {
    return formatter.format(Math.round(deltaMs / 1000), "second");
  }

  const absMinutes = Math.round(absSeconds / 60);
  if (absMinutes < 60) {
    return formatter.format(Math.round(deltaMs / (60 * 1000)), "minute");
  }

  const absHours = Math.round(absMinutes / 60);
  if (absHours < 24) {
    return formatter.format(Math.round(deltaMs / (60 * 60 * 1000)), "hour");
  }

  const absDays = Math.round(absHours / 24);
  return formatter.format(Math.round(deltaMs / (24 * 60 * 60 * 1000)), "day");
}

export function getCountdownParts(endAt: string, now = new Date()) {
  const diff = Math.max(0, new Date(endAt).getTime() - now.getTime());
  const totalSeconds = Math.floor(diff / 1000);

  const days = Math.floor(totalSeconds / (60 * 60 * 24));
  const hours = Math.floor((totalSeconds % (60 * 60 * 24)) / (60 * 60));
  const minutes = Math.floor((totalSeconds % (60 * 60)) / 60);

  return {
    days,
    hours,
    minutes,
    hasEnded: diff === 0
  };
}

export function truncateText(value: string, maxLength: number) {
  if (value.length <= maxLength) {
    return value;
  }

  return `${value.slice(0, maxLength - 1).trimEnd()}…`;
}
