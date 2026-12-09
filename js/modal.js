export function initModal() {
  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-open-modal]');
    if (!trigger) return;
    const dialog = document.getElementById(trigger.dataset.openModal);
    if (dialog instanceof HTMLDialogElement && !dialog.open) dialog.showModal();
  });
}
