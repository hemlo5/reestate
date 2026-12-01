export function usernameBaseFromEmail(email: string): string {
  const localPart = email.trim().toLowerCase().split('@')[0] || 'user';
  const cleaned = localPart.replace(/[^a-z0-9._-]/g, '-').replace(/^[^a-z0-9]+/, '');
  return (cleaned || 'user').slice(0, 30);
}

export async function uniqueUsernameFromEmail(
  email: string,
  isTaken: (username: string) => Promise<boolean>
): Promise<string> {
  const base = usernameBaseFromEmail(email);
  let username = base;
  let suffix = 2;
  while (await isTaken(username)) {
    const ending = String(suffix++);
    username = `${base.slice(0, 30 - ending.length)}${ending}`;
  }
  return username;
}
