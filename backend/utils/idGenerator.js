export function generateId(role, department, year, count) {
  const yearSuffix = year.toString().slice(-2);
  const number = String(count).padStart(3, "0");

  if (role === "student") return `${department}${yearSuffix}-${number}`;
  if (role === "teacher") return `L${department}${yearSuffix}-${number}`;
  if (role === "finance") return `FI${department}${yearSuffix}-${number}`;
  return null;
}
