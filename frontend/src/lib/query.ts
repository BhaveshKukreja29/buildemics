export type Query = { q: string; skill: string; subject: string; grade: string; featured: boolean };

export function toSearch(query: Query, offset = 0) {
  const params = new URLSearchParams();
  if (query.q) params.set("q", query.q);
  if (query.skill) params.set("skill", query.skill);
  if (query.subject) params.set("subject", query.subject);
  if (query.grade) params.set("grade", query.grade);
  if (query.featured) params.set("featured", "true");
  if (offset) params.set("offset", String(offset));
  return params.toString();
}
