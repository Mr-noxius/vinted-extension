const fields = ['profileName','tone','marginTarget','replyLanguage'];
async function load() {
  const data = await chrome.storage.sync.get(fields);
  fields.forEach(id => {
    const el = document.getElementById(id);
    if (el && data[id] !== undefined) el.value = data[id];
  });
}
async function save() {
  const payload = Object.fromEntries(fields.map(id => [id, document.getElementById(id).value]));
  await chrome.storage.sync.set(payload);
  const status = document.getElementById('status');
  status.textContent = 'Saved';
  setTimeout(() => status.textContent = '', 1400);
}
document.getElementById('saveBtn').addEventListener('click', save);
load();
