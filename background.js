chrome.runtime.onInstalled.addListener(() => {
  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {});
  chrome.storage.sync.set({
    profileName: 'Menno',
    tone: 'friendly',
    marginTarget: 18,
    autoOpenPanel: true,
    replyLanguage: 'English',
    signature: 'Best, Menno'
  });
});

chrome.action.onClicked.addListener(async (tab) => {
  if (!tab.id) return;
  try { await chrome.sidePanel.open({ tabId: tab.id }); } catch (e) {}
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'GET_CONTEXT_HELP') {
    sendResponse({
      tips: [
        'Keep replies short and buyer-friendly.',
        'Confirm condition before sending price updates.',
        'Fill listing fields, then review manually before publishing.'
      ]
    });
  }
  return true;
});
