/* 
    Handles scroll locking for a11y dialog modal.
*/
const dialogSelector = document.querySelector('[data-a11y-dialog]');
const html = document.documentElement;

const dialog = new A11yDialog(dialogSelector);

dialog.on('show', () => {
    html.style.overflowY = 'hidden';

});
dialog.on('hide', () => {
    html.style.overflowY = '';
});

/* 
    Close handler.
*/
dialogSelector.addEventListener('click', function(e) {
    if (e.target.classList.contains('js-dialog-container')) {
        dialog.hide();
    }
});



