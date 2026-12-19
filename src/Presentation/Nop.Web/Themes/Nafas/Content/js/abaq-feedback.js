(() => {
  const ar = document.documentElement.dir === 'rtl';
  const bar = document.getElementById('bar-notification');
  if (bar) {
    new MutationObserver(() => {
      for (const note of bar.querySelectorAll('.bar-notification:not([role])')) {
        const error = note.classList.contains('error');
        note.setAttribute('role',error?'alert':'status');
        const close = note.querySelector('.close');
        if (!close) continue;
        close.tabIndex = 0;
        close.setAttribute('role','button');
        close.setAttribute('aria-label',ar?'إغلاق':'Close');
        close.onkeydown = e => {
          if (e.key === 'Enter' || e.key === ' ') {e.preventDefault(); close.click();}
        };
        note.onfocusin = () => note.dispatchEvent(new MouseEvent('mouseover',{bubbles:true}));
      }
    }).observe(bar,{childList:true});
  }
  const copy = document.querySelector('[data-copy-code]');
  if (copy) copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(copy.dataset.copyCode);
      displayBarNotification((ar?'تم نسخ كود الخصم ':'Discount code copied ') + copy.dataset.copyCode,'success',4000);
    } catch {
      displayBarNotification((ar?'انسخ الكود يدويًا ':'Copy the code manually ') + copy.dataset.copyCode,'warning',6000);
    }
  };
})();
window.abaqConfirm = function(action) {
  const ar = document.documentElement.dir === 'rtl';
  const labels = {
    address:['حذف هذا العنوان؟','Delete this address?'],
    account:['طلب حذف حسابك؟','Request account deletion?'],
    order:['إلغاء هذا الطلب؟','Cancel this order?'],
    wishlist:['حذف قائمة المفضلة هذه؟','Delete this wishlist?'],
    connection:['إزالة ربط هذا الحساب؟','Disconnect this account?']
  };
  const title = labels[action][ar?0:1];
  if (!window.HTMLDialogElement) return Promise.resolve(window.confirm(title));
  return new Promise(resolve => {
    const dialog = document.createElement('dialog');
    dialog.className = 'abaq-confirm';
    dialog.setAttribute('aria-labelledby','abaq-question');
    dialog.innerHTML = '<h2 id="abaq-question"></h2><form method="dialog"><button value="back" autofocus></button><button value="accept"></button></form>';
    dialog.querySelector('h2').textContent = title;
    dialog.querySelector('[value=back]').textContent = ar?'تراجع':'Go back';
    dialog.querySelector('[value=accept]').textContent = ar?'تأكيد':'Confirm';
    dialog.onclose = () => {
      dialog.remove();
      resolve(dialog.returnValue === 'accept');
    };
    document.body.append(dialog);
    dialog.showModal();
  });
};

// One-page checkout replaces the address form after each AJAX step.
(() => {
  const checkout = document.getElementById('checkout-steps');
  if (!checkout) return;
  const ar = document.documentElement.dir === 'rtl';

  function check(field) {
    const row = field.closest('.inputs');
    const hint = row.querySelector('[data-valmsg-for]');
    if (!hint) return true;

    let message = '';
    if (!field.value.trim() && row.querySelector('.required')?.getClientRects().length) {
      message = field.dataset.valRequired || (ar ? 'هذا الحقل مطلوب' : 'Please complete this field.');
    } else if (field.type === 'email' && field.validity.typeMismatch) {
      message = ar ? 'أدخل بريدًا إلكترونيًا صحيحًا' : 'Enter a valid email address.';
    }
    hint.id ||= field.id + '-message';
    hint.textContent = message;
    hint.classList.toggle('field-validation-error', !!message);
    hint.classList.toggle('field-validation-valid', !message);
    field.classList.toggle('input-validation-error', !!message);
    field.setAttribute('aria-invalid', String(!!message));
    field.setAttribute('aria-describedby', hint.id);
    return !message;
  }

  checkout.addEventListener('click', event => {
    const button = event.target.closest('.new-address-next-step-button, #save-billing-address-button, #save-shipping-address-button');
    if (!button) return;
    const fields = button.closest('.tab-section').querySelectorAll('.boutique-address > .inputs > :is(input,select)');
    let first;
    for (const field of fields) {
      if (!field.disabled && field.getClientRects().length && !check(field)) first ??= field;
    }
    if (!first) return;
    event.preventDefault();
    event.stopPropagation();
    first.focus();
    first.scrollIntoView({block:'center'});
  }, true);

  checkout.addEventListener('input', event => {
    if (event.target.matches('.boutique-address [aria-invalid="true"]')) check(event.target);
  });
})();

(() => {
  const menu = document.querySelector('.scent-menu');
  if (!menu) return;
  const closeOutside = event => {
    if (!menu.contains(event.target)) menu.open = false;
  };
  document.addEventListener('click', closeOutside);
  document.addEventListener('focusin', closeOutside);
  menu.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });
})();
