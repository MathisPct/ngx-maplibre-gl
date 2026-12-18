import { signal } from '@angular/core';

/** Journal affiché dans la page (et recopié dans la console). */
export const eventLog = signal<string[]>([]);

export function log(line: string): void {
  console.log(line);
  eventLog.update((lines) => [...lines, line]);
}
