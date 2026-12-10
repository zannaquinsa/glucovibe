function pad(value: number): string {
  return String(value).padStart(2, "0");
}

function toDateStamp(date: Date): string {
  return `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(
    date.getUTCDate()
  )}T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(
    date.getUTCSeconds()
  )}Z`;
}

/** Tanggal berikutnya (YYYYMMDD); akhir acara sehari penuh bersifat eksklusif. */
function nextDay(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const next = new Date(Date.UTC(y, m - 1, d + 1));
  return `${next.getUTCFullYear()}${pad(next.getUTCMonth() + 1)}${pad(next.getUTCDate())}`;
}

/** Tautan "tambah acara" Google Calendar; tidak memerlukan login dari aplikasi ini. */
export function googleCalendarUrl(
  isoDate: string,
  summary: string,
  description: string
): string {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: summary,
    dates: `${isoDate.replaceAll("-", "")}/${nextDay(isoDate)}`,
    details: description,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function downloadReminder(
  isoDate: string,
  summary: string,
  description: string
): void {
  const date = isoDate.replaceAll("-", "");
  const endDate = nextDay(isoDate);
  const now = new Date();
  const uid = `reminder-${date}-${now.getTime()}@glucovibe`;

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//GlucoVibe//Pengingat Pemeriksaan//ID",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${toDateStamp(now)}`,
    `DTSTART;VALUE=DATE:${date}`,
    `DTEND;VALUE=DATE:${endDate}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${description.replaceAll("\n", "\\n")}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT9H",
    "ACTION:DISPLAY",
    `DESCRIPTION:${summary}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  const blob = new Blob([lines.join("\r\n")], {
    type: "text/calendar;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `pengingat-pemeriksaan-${date}.ics`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
