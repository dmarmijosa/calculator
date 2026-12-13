import { CommonModule } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CalculatorService } from '../../services/calculator.service';
import { CalculatorComponent } from './calculator.component';

describe('CalculatorComponent', () => {
  let fixture: ComponentFixture<CalculatorComponent>;
  const unrelatedKey = 'other-feature-test';

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommonModule],
      declarations: [CalculatorComponent]
    }).compileComponents();
    TestBed.inject(CalculatorService).clearMemory();
    fixture = TestBed.createComponent(CalculatorComponent);
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.inject(CalculatorService).clearMemory();
    sessionStorage.removeItem(unrelatedKey);
  });

  function press(...keyLabels: string[]): void {
    const calculator = fixture.nativeElement as HTMLElement;
    for (const keyLabel of keyLabels) {
      const keys = Array.from(calculator.querySelectorAll<HTMLElement>('tbody td, tbody th'));
      const key = keys.find((candidate) => candidate.textContent?.trim() === keyLabel);
      if (!key) throw new Error('Missing calculator key: ' + keyLabel);
      key.click();
      fixture.detectChanges();
    }
  }

  it('uses the most recent operator when the next operand is empty', () => {
    press('8', '+', 'x', '2', '=');
    expect(fixture.componentInstance.displayValue).toBe('16');
  });

  it('evaluates a complete operation before starting the next one', () => {
    press('8', '-', '3', 'x', '2', '=');
    expect(fixture.componentInstance.displayValue).toBe('10');
    press('7');
    expect(fixture.componentInstance.displayValue).toBe('7');
  });

  it('clears the pending operation without clearing unrelated memory', () => {
    sessionStorage.setItem(unrelatedKey, 'preserve');
    press('4', 'M+', '8', '+', 'C', '2', '=');
    expect(fixture.componentInstance.displayValue).toBe('2');
    expect(fixture.componentInstance.hasMemory()).toBeFalse();
    expect(sessionStorage.getItem(unrelatedKey)).toBe('preserve');
  });

  it('accepts a leading decimal separator and ignores a second one', () => {
    press('.', '5', '.', '2', '+', '1', '=');
    expect(fixture.componentInstance.displayValue).toBe('1.52');
  });

  it('recovers from division by zero when a new number is typed', () => {
    press('8', '÷', '0', '=');
    expect(fixture.componentInstance.hasError).toBeTrue();
    press('2', '+', '3', '=');
    expect(fixture.componentInstance.hasError).toBeFalse();
    expect(fixture.componentInstance.displayValue).toBe('5');
  });

  it('ignores a unary operator on an empty display and handles negative roots', () => {
    press('√');
    expect(fixture.componentInstance.displayValue).toBe('');
    press('9', '±', '√');
    expect(fixture.componentInstance.hasError).toBeTrue();
    press('9', '√');
    expect(fixture.componentInstance.displayValue).toBe('3');
  });

  it('can recall the saved value as a right operand', () => {
    press('4', 'M+', '2', 'x', 'MR', '=');
    expect(fixture.componentInstance.displayValue).toBe('8');
    expect(fixture.componentInstance.hasMemory()).toBeTrue();
  });
});
