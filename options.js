// Reads and writes the herogpu consent flag through the service-worker bridge.
const box = document.getElementById("zerogpu-opt-in");
const status = document.getElementById("zerogpu-status");

// The last state the service worker confirmed, and which request confirmed it.
// A failed write puts the box back to this, instead of leaving the user's click
// standing as though it had saved.
let stored = null;
let storedSeq = 0;

// The bridge answers each request on its own: a read is a storage lookup, a
// write also waits for the offscreen document to start or stop. So the initial
// read can land after a write the user has already made. Only the newest
// request is allowed to paint; an older answer is stale by definition.
let latest = 0;

const request = (message, done) => {
  const seq = ++latest;
  chrome.runtime.sendMessage(message, (res) => {
    // Read lastError either way — left unread, Chrome logs it as unchecked. It
    // is also the only signal when the service worker never answers at all.
    const error = chrome.runtime.lastError?.message;
    // Too stale to paint is not too stale to be true. A write that landed while
    // a newer one was in flight is still the freshest word on what is actually
    // stored, and dropping it would leave a later failure restoring the box to
    // a state two toggles old. Only an older answer than the one already
    // recorded is discarded.
    if (res?.ok && seq > storedSeq) {
      stored = res.consent;
      storedSeq = seq;
    }
    if (seq === latest) done(res, error);
  });
};

const setStatus = (text, isError) => {
  status.textContent = text;
  status.classList.toggle("error", !!isError);
};

const render = (consent) => {
  box.indeterminate = false;
  box.checked = !!consent?.optedIn;
  setStatus(
    consent?.updatedAt
      ? `Last changed ${new Date(consent.updatedAt).toLocaleString()}.`
      : "",
    false
  );
};

// Nothing was stored, so the SDK is still doing whatever it was doing before the
// click. Show that, and never a bare unchecked box — that would claim sharing is
// off while it is running.
const restore = (message) => {
  if (stored) {
    box.indeterminate = false;
    box.checked = !!stored.optedIn;
  } else {
    box.indeterminate = true;
  }
  setStatus(message, true);
};

request({ type: "zerogpu:getConsent" }, (res, error) => {
  if (res?.ok) {
    render(res.consent);
    return;
  }
  restore(error || res?.error || "Could not read your current setting.");
});

box.addEventListener("change", () => {
  request({ type: "zerogpu:setConsent", optedIn: box.checked }, (res, error) => {
    if (res?.ok) {
      render(res.consent);
      return;
    }
    restore(error || res?.error || "Could not save your choice — sharing is unchanged.");
  });
});
