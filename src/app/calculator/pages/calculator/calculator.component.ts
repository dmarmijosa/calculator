import { Component } from '@angular/core';
import { CalculatorService } from '../../services/calculator.service';

type BinaryOperator = '+' | '-' | 'x' | '/';
type UnaryOperator = 'inv' | 'pot' | 'sqrt';

@Component({
  selector: 'app-calculator',
  templateUrl: './calculator.component.html',
  styleUrls: ['./calculator.component.css']
})
export class CalculatorComponent {
  displayValue = '';
  hasError = false;

  private pendingOperation: { operator: BinaryOperator; leftOperand: number } | null = null;
  private replaceOnNextDigit = false;

  constructor(private readonly calculatorService: CalculatorService) {}

  appendDigit(digit: string): void {
    const currentEntry = this.replaceOnNextDigit ? '' : this.displayValue;
    if (digit === '.' && currentEntry.includes('.')) return;
    const nextEntry = digit === '.' && !currentEntry ? '0.' : currentEntry + digit;
    if (!Number.isFinite(Number(nextEntry))) return;
    this.hasError = false;
    this.replaceOnNextDigit = false;
    this.displayValue = nextEntry;
  }

  deleteLastDigit(): void {
    this.hasError = false;
    this.replaceOnNextDigit = false;
    this.displayValue = this.displayValue.slice(0, -1);
    if (this.displayValue === '-' || !Number.isFinite(Number(this.displayValue))) {
      this.displayValue = '';
    }
  }

  clearCalculator(): void {
    this.displayValue = '';
    this.pendingOperation = null;
    this.replaceOnNextDigit = false;
    this.hasError = false;
    this.calculatorService.clearMemory();
  }

  saveValue(): void {
    if (!this.displayValue || this.hasError) return;
    this.calculatorService.saveMemory(this.displayValue);
    this.displayValue = '';
    this.replaceOnNextDigit = false;
  }

  recallValue(): void {
    const savedValue = this.calculatorService.readMemory();
    if (savedValue === null) return;
    this.displayValue = savedValue;
    this.replaceOnNextDigit = false;
    this.hasError = false;
  }

  hasMemory(): boolean {
    return this.calculatorService.readMemory() !== null;
  }

  toggleSign(): void {
    if (!this.displayValue || this.hasError) return;
    this.displayValue = this.displayValue.startsWith('-')
      ? this.displayValue.slice(1)
      : '-' + this.displayValue;
  }

  selectOperator(operator: BinaryOperator): void {
    if (this.hasError) return;
    if (!this.displayValue) {
      if (this.pendingOperation) this.pendingOperation.operator = operator;
      return;
    }

    if (this.pendingOperation) this.calculate();
    if (this.hasError) return;

    this.pendingOperation = { operator, leftOperand: Number(this.displayValue) };
    this.displayValue = '';
    this.replaceOnNextDigit = false;
  }

  calculate(): void {
    if (!this.pendingOperation || !this.displayValue || this.hasError) return;
    const { operator, leftOperand } = this.pendingOperation;
    const rightOperand = Number(this.displayValue);
    this.pendingOperation = null;

    switch (operator) {
      case '+': this.showResult(leftOperand + rightOperand); break;
      case '-': this.showResult(leftOperand - rightOperand); break;
      case 'x': this.showResult(leftOperand * rightOperand); break;
      case '/': this.showResult(leftOperand / rightOperand); break;
    }
  }

  applyUnaryOperator(operator: UnaryOperator): void {
    if (!this.displayValue || this.hasError) return;
    const operand = Number(this.displayValue);
    switch (operator) {
      case 'inv': this.showResult(1 / operand); break;
      case 'pot': this.showResult(operand ** 2); break;
      case 'sqrt': this.showResult(Math.sqrt(operand)); break;
    }
  }

  private showResult(result: number): void {
    this.hasError = !Number.isFinite(result);
    this.displayValue = this.hasError ? '0' : String(result);
    this.replaceOnNextDigit = true;
    if (this.hasError) this.pendingOperation = null;
  }
}
