export function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDay(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function truncate(text, length = 180) {
  if (!text) return "";
  if (text.length <= length) return text;
  return `${text.slice(0, length).trim()}…`;
}

export function senderLabel(sender) {
  if (sender === "human") return "You";
  if (sender === "assistant") return "Claude";
  return sender || "Unknown";
}

export function roleLabel(role) {
  if (role === "user") return "You";
  if (role === "assistant") return "Claude";
  return role || "Unknown";
}
