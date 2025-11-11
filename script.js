// script.js - implements required behaviors

// Helper: cookie functions
function setCookie(name, value, days=7) {
  const d = new Date();
  d.setTime(d.getTime() + (days*24*60*60*1000));
  document.cookie = name + '=' + encodeURIComponent(value) + ';expires=' + d.toUTCString() + ';path=/';
}
function getCookie(name) {
  const v = document.cookie.match('(^|;)\s*' + name + '\s*=\s*([^;]+)');
  return v ? decodeURIComponent(v.pop()) : null;
}
function deleteCookie(name) {
  document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
}

// 1) swap content of blocks 3 and 6
function swapBlocks() {
  const b3 = document.getElementById('block3');
  const b6 = document.getElementById('block6');
  if (b3 && b6) {
    const temp = document.createElement('div');
    temp.appendChild(b3.cloneNode(true));
    const b3Clone = temp.firstChild;
    temp.innerHTML = '';
    temp.appendChild(b6.cloneNode(true));
    const b6Clone = temp.firstChild;
    // replace
    b3.parentNode.replaceChild(b6Clone, b3);
    b6.parentNode.replaceChild(b3Clone, b6);
  }
}

// 2) area of parallelogram
function setupAreaCalc() {
  const btn = document.getElementById('areaBtn');
  const base = document.getElementById('parBase');
  const height = document.getElementById('parHeight');
  const res = document.getElementById('areaResult');
  btn.addEventListener('click', () => {
    const b = parseFloat(base.value);
    const h = parseFloat(height.value);
    if (isNaN(b) || isNaN(h) || b<0 || h<0) {
      res.textContent = 'Будь ласка, введіть додатні числа для основи й висоти.';
      return;
    }
    const area = b * h;
    res.textContent = 'Площа паралелограма: ' + area;
  });
}

// 3) max digit, cookies and dialogs
function setupMaxDigit() {
  const form = document.getElementById('maxdigit-form');
  const input = document.getElementById('maxDigitInput');
  const btn = document.getElementById('maxDigitBtn');

  // on load check cookie
  const stored = getCookie('maxDigitResult');
  if (stored) {
    // show confirm dialog with stored info and inform that pressing OK will delete cookie and hide form
    const proceed = confirm('Збережено результат: "' + stored + '". Після натискання "ОК" ці дані будуть видалені. Форма при цьому не буде показуватись.');
    if (proceed) {
      deleteCookie('maxDigitResult');
      alert('Cookies видалено.');
      // reload to initial state (form visible)
      location.reload();
      return;
    } else {
      // if user cancels, keep cookie and keep form hidden
      form.style.display = 'none';
      return;
    }
  }

  btn.addEventListener('click', () => {
    const val = input.value.trim();
    if (!/^[0-9]+$/.test(val)) {
      alert('Введіть натуральне число (всі символи мають бути цифрами).');
      return;
    }
    let max = -1;
    for (const ch of val) {
      const d = parseInt(ch,10);
      if (d>max) max = d;
    }
    alert('Максимальна цифра: ' + max);
    setCookie('maxDigitResult', max, 7);
    // hide form after saving as in spec
    form.style.display = 'none';
  });
}

// 4) mouseout alignment and localStorage
function setupAlignment() {
  const blocks = ['block2','block4','block5'];
  // restore saved alignments
  blocks.forEach(id => {
    const saved = localStorage.getItem('align_' + id);
    if (saved === 'right') {
      const el = document.getElementById(id);
      if (el) el.style.textAlign = 'right';
    }
  });

  // on mouseout set align if corresponding radio selected
  document.addEventListener('mouseout', (e) => {
    // radio for block2
    const r2 = document.querySelector('input[name="align-block2"]:checked');
    if (r2 && r2.value === 'right') {
      const el = document.getElementById('block2');
      if (el) {
        el.style.textAlign = 'right';
        localStorage.setItem('align_block2', 'right');
      }
    }
    const r4 = document.querySelector('input[name="align-block4"]:checked');
    if (r4 && r4.value === 'right') {
      const el = document.getElementById('block4');
      if (el) {
        el.style.textAlign = 'right';
        localStorage.setItem('align_block4', 'right');
      }
    }
    const r5 = document.querySelector('input[name="align-block5"]:checked');
    if (r5 && r5.value === 'right') {
      const el = document.getElementById('block5');
      if (el) {
        el.style.textAlign = 'right';
        localStorage.setItem('align_block5', 'right');
      }
    }
  });
}

// 5) create numbered list dynamically and save to localStorage; remove saved lists on reload
function setupDynamicLists() {
  // clear previous saved lists on page load (requirement г)
  const savedKeys = Object.keys(localStorage).filter(k => k.startsWith('dynlist_'));
  savedKeys.forEach(k => localStorage.removeItem(k));

  // when user clicks .select-trigger, show a small form to add list items for that block
  document.querySelectorAll('.select-trigger').forEach(trigger => {
    trigger.addEventListener('click', () => {
      const blockId = trigger.dataset.block;
      showListForm(blockId, trigger);
    });
  });

  function showListForm(blockId, triggerEl) {
    // prevent multiple forms
    if (document.getElementById('list-form-' + blockId)) return;
    const form = document.createElement('div');
    form.id = 'list-form-' + blockId;
    form.className = 'list-form';
    form.innerHTML = `
      <h4>Додати нумерований список у ${blockId}</h4>
      <div id="items-${blockId}"></div>
      <button type="button" id="additem-${blockId}">Додати пункт</button>
      <button type="button" id="savelist-${blockId}">Зберегти список в localStorage і додати в кінець блоку</button>
      <button type="button" id="closelist-${blockId}">Закрити</button>
    `;
    triggerEl.parentNode.insertBefore(form, triggerEl.nextSibling);

    const itemsDiv = form.querySelector('#items-' + blockId);
    const addBtn = form.querySelector('#additem-' + blockId);
    const saveBtn = form.querySelector('#savelist-' + blockId);
    const closeBtn = form.querySelector('#closelist-' + blockId);

    addBtn.addEventListener('click', () => {
      const idx = itemsDiv.children.length + 1;
      const row = document.createElement('div');
      row.innerHTML = `<label>Пункт ${idx}: <input type="text" class="list-input"></label>
                       <button class="remove-item">Видалити</button>`;
      itemsDiv.appendChild(row);
      row.querySelector('.remove-item').addEventListener('click', () => row.remove());
    });

    saveBtn.addEventListener('click', () => {
      const inputs = Array.from(form.querySelectorAll('.list-input')).map(i => i.value.trim()).filter(Boolean);
      const ol = document.createElement('ol');
      inputs.forEach(v => {
        const li = document.createElement('li'); li.textContent = v;
        ol.appendChild(li);
      });
      // save structured in localStorage
      const key = 'dynlist_' + blockId;
      localStorage.setItem(key, JSON.stringify(inputs));
      // append list to block
      const block = document.getElementById(blockId);
      block.appendChild(ol);
      // remove form
      form.remove();
    });

    closeBtn.addEventListener('click', () => form.remove());
  }
}

// Init all features
document.addEventListener('DOMContentLoaded', () => {
  swapBlocks();
  setupAreaCalc();
  setupMaxDigit();
  setupAlignment();
  setupDynamicLists();
});
