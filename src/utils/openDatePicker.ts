export function openDatePicker(input: HTMLInputElement | null): void {
  if (!input) {
    return;
  }

  let pickerOpened = false;
  try {
    if (typeof input.showPicker === 'function') {
      input.showPicker();
      pickerOpened = true;
    }
  } catch {
    pickerOpened = false;
  }

  if (!pickerOpened) {
    input.focus();
    input.click();
  }
}
