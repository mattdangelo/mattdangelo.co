// Opens the device's file picker. Resolves to null if the user cancels.
// Must be called directly from a user action (e.g. a key press), otherwise
// browsers refuse to open the picker.
export const pickImage = (): Promise<File | null> =>
  new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.style.display = 'none';

    const finish = (file: File | null) => {
      input.remove();
      resolve(file);
    };
    input.addEventListener('change', () => finish(input.files?.[0] ?? null));
    input.addEventListener('cancel', () => finish(null));

    // Safari can drop the events of an input that isn't in the document.
    document.body.appendChild(input);
    input.click();
  });
