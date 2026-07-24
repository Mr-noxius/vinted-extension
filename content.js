
(() => {
  if (window.__VINTBOOST_V41__) return;
  window.__VINTBOOST_V41__ = true;

  const candidates = () => Array.from(document.querySelectorAll('input, textarea, [contenteditable="true"], button'));
  const txt = (el) => (el?.value || el?.innerText || el?.textContent || '').trim();
  const norm = (s='') => s.toLowerCase().replace(/\s+/g,' ').trim();
  const labelText = (el) => norm([el.placeholder, el.getAttribute('aria-label'), el.name, el.id, el.closest('label')?.innerText, el.form?.innerText].filter(Boolean).join(' '));
  const matchAny = (el, pats) => pats.some(p => labelText(el).includes(p));
  const setVal = (el, value) => {
    if (!el) return false;
    el.focus();
    if (el.isContentEditable) { el.innerText = value; }
    else { el.value = value; }
    el.dispatchEvent(new InputEvent('input', { bubbles:true, data:value, inputType:'insertText' }));
    el.dispatchEvent(new Event('change', { bubbles:true }));
    return true;
  };

  function findField(kind) {
    const els = candidates();
    const map = {
      message: ['message','chat','reply','send a message','write a message','your message','type your message'],
      title: ['title','item title','name','product name'],
      description: ['description','details','about this item','tell us about','describe'],
      price: ['price','€','eur','amount']
    };
    const pats = map[kind] || [];
    return els.find(el => matchAny(el, pats));
  }

  function scan() {
    const messageField = findField('message');
    const titleField = findField('title');
    const descField = findField('description');
    const priceField = findField('price');
    const allInputs = candidates().filter(el => ['INPUT','TEXTAREA'].includes(el.tagName));
    return {
      pageType: messageField ? 'message' : titleField || descField || priceField ? 'listing' : 'generic',
      url: location.href,
      messageText: txt(messageField),
      listingTitle: txt(titleField),
      listingDescription: txt(descField),
      hasPriceField: !!priceField,
      inputsFound: allInputs.length,
      hints: allInputs.slice(0,8).map(el => labelText(el)).filter(Boolean)
    };
  }

  function flashStatus(text) {
    const el = document.getElementById('vintboost-status') || (() => {
      const d = document.createElement('div');
      d.id = 'vintboost-status';
      d.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:2147483647;background:#111823;color:#edf3f8;border:1px solid #273241;border-radius:14px;padding:10px 12px;font:12px Inter,Arial,sans-serif;box-shadow:0 12px 32px rgba(0,0,0,.35);max-width:280px;';
      document.documentElement.appendChild(d);
      return d;
    })();
    el.textContent = text;
    clearTimeout(window.__vbsT);
    window.__vbsT = setTimeout(() => el.remove(), 2600);
  }

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === 'SCAN_PAGE') { const r = scan(); flashStatus(`Scan: ${r.pageType} (${r.inputsFound} inputs)`); sendResponse(r); return true; }
    if (message.type === 'FILL_REPLY') { const ok = setVal(findField('message'), message.text || ''); flashStatus(ok ? 'Reply draft inserted' : 'No message field found'); sendResponse({ ok }); return true; }
    if (message.type === 'FILL_LISTING') {
      const titleEl = findField('title');
      const descEl = findField('description');
      const priceEl = findField('price');
      const okTitle = setVal(titleEl, message.title || '');
      const okDesc = setVal(descEl, message.description || '');
      const price = (message.priceHint || '').match(/\d+[\.,]?\d*/);
      const okPrice = price ? setVal(priceEl, price[0].replace(',', '.')) : false;
      const ok = okTitle || okDesc || okPrice;
      flashStatus(ok ? 'Listing fields filled' : 'No listing fields found');
      sendResponse({ ok, found: { title: !!titleEl, desc: !!descEl, price: !!priceEl } });
      return true;
    }
  });
})();
