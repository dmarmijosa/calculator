import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class CalculatorService {
  private readonly memoryKey = 'number';

  saveMemory(value: string): void {
    sessionStorage.setItem(this.memoryKey, value);
  }

  clearMemory(): void {
    sessionStorage.removeItem(this.memoryKey);
  }

  readMemory(): string | null {
    return sessionStorage.getItem(this.memoryKey);
  }
}
