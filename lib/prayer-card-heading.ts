/** Compare presentation labels only. Never normalize stored prayer or Arabic text. */
export function repeatsPrayerTitle(situation: string, title: string): boolean {
  const withoutFinalPeriod = (value: string) => value.trim().replace(/\.$/u, '').trimEnd();
  return withoutFinalPeriod(situation) === withoutFinalPeriod(title);
}
