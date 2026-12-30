import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceTapCounter,
  isAdminKeyboardShortcut,
  verifyAdminPassphrase,
} from './adminAuth';

test('verifyAdminPassphrase validates exact passphrase and rejects invalid input', async () => {
  assert.equal(await verifyAdminPassphrase('NOT RECOVERED STAFF TEAM'), true);
  assert.equal(await verifyAdminPassphrase('  NOT RECOVERED STAFF TEAM  '), true);
  assert.equal(await verifyAdminPassphrase('not recovered staff team'), false);
  assert.equal(await verifyAdminPassphrase('wrong password'), false);
  assert.equal(await verifyAdminPassphrase(''), false);
});

test('advanceTapCounter triggers on 5th rapid tap and resets after timeout', () => {
  let state = { count: 0, lastTapAt: 0 };
  for (let i = 1; i <= 4; i++) {
    const res = advanceTapCounter(state, i * 300);
    assert.equal(res.triggered, false);
    assert.equal(res.nextState.count, i);
    state = res.nextState;
  }

  const fifth = advanceTapCounter(state, 1500);
  assert.equal(fifth.triggered, true);
  assert.equal(fifth.nextState.count, 0);

  // Timeout resets back to 1
  const expired = advanceTapCounter({ count: 3, lastTapAt: 1000 }, 5000);
  assert.equal(expired.triggered, false);
  assert.equal(expired.nextState.count, 1);
});

test('isAdminKeyboardShortcut matches Ctrl+Alt+A, Cmd+Option+A, and Ctrl+Shift+.', () => {
  assert.equal(
    isAdminKeyboardShortcut({ ctrlKey: true, metaKey: false, altKey: true, shiftKey: false, code: 'KeyA' }),
    true
  );
  assert.equal(
    isAdminKeyboardShortcut({ ctrlKey: false, metaKey: true, altKey: true, shiftKey: false, code: 'KeyA' }),
    true
  );
  assert.equal(
    isAdminKeyboardShortcut({ ctrlKey: true, metaKey: false, altKey: false, shiftKey: true, code: 'Period' }),
    true
  );
  assert.equal(
    isAdminKeyboardShortcut({ ctrlKey: true, metaKey: false, altKey: false, shiftKey: false, code: 'KeyA' }),
    false
  );
});
