function formatDateToReadable(inputDate) {
  if (!inputDate) return "";
  const date = new Date(inputDate);
  if (isNaN(date.getTime())) {
    return inputDate;
  }

  const suffixes = ["th", "st", "nd", "rd"];
  const day = date.getDate();
  const monthNames = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  const year = date.getFullYear();

  const suffix =
    day % 10 >= 1 && day % 10 <= 3 && ![11, 12, 13].includes(day % 100)
      ? suffixes[day % 10]
      : suffixes[0];

  return `${day}${suffix} ${monthNames[date.getMonth()]} ${year}`;
}

function formatDateWithDay(inputDate) {
  if (!inputDate) return "";
  const date = new Date(inputDate);
  if (isNaN(date.getTime())) {
    return inputDate;
  }

  const dayNames = [
    "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday",
  ];
  const day = date.getDate();
  const dayName = dayNames[date.getDay()];
  const monthNames = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  const year = date.getFullYear();

  return `${dayName}, ${day} ${monthNames[date.getMonth()]} ${year}`;
}

function stripHtml(html = "") {
  if (!html) return "";
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function calculateReadingTime(htmlOrText = "") {
  const text = stripHtml(htmlOrText);
  if (!text) return 1;
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 180));
}

export {
  formatDateWithDay,
  formatDateToReadable,
  stripHtml,
  calculateReadingTime,
};
