import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateCommunityInput,
  validateDiscordInviteUrl,
  validateDiscordUsername,
  validateLogoSource,
  validateOwnershipRequestInput,
} from './communityValidation.ts';

test('validateDiscordInviteUrl accepts valid Discord invite links and blocks unsafe URLs', () => {
  assert.equal(validateDiscordInviteUrl('https://discord.gg/abc123').valid, true);
  assert.equal(validateDiscordInviteUrl('https://discord.com/invite/kYCAubytpy').valid, true);
  assert.equal(validateDiscordInviteUrl('http://discord.gg/abc123').valid, false);
  assert.equal(validateDiscordInviteUrl('javascript:alert(1)').valid, false);
  assert.equal(validateDiscordInviteUrl('https://example.com/invite/abc').valid, false);
  assert.equal(validateDiscordInviteUrl('https://discord.com/channels/123').valid, false);
});

test('validateDiscordUsername enforces full Discord username without spaces', () => {
  const valid1 = validateDiscordUsername('alpine_lead');
  assert.equal(valid1.valid, true);
  assert.equal(valid1.value, '@alpine_lead');

  const valid2 = validateDiscordUsername('@Ranger.04');
  assert.equal(valid2.valid, true);
  assert.equal(valid2.value, '@ranger.04');

  const legacy = validateDiscordUsername('OldUser#1234');
  assert.equal(legacy.valid, true);
  assert.equal(legacy.value, 'OldUser#1234');

  assert.equal(validateDiscordUsername('John Doe').valid, false);
  assert.equal(validateDiscordUsername('a').valid, false);
  assert.equal(validateDiscordUsername('bad..name').valid, false);
  assert.equal(validateDiscordUsername('').valid, false);
});

test('validateLogoSource requires logo when required=true and blocks unsafe formats', () => {
  assert.equal(validateLogoSource('', true).valid, false);
  assert.equal(validateLogoSource('', false).valid, true);
  assert.equal(validateLogoSource('https://example.com/logo.png', true).valid, true);
  assert.equal(validateLogoSource('data:image/png;base64,iVBORw0KGgo=', true).valid, true);
  assert.equal(validateLogoSource('data:image/svg+xml;base64,PHN2Zz4=', true).valid, false);
  assert.equal(validateLogoSource('javascript:alert(1)', true).valid, false);
  assert.equal(validateLogoSource('http://example.com/logo.png', true).valid, false);
});

test('validateCommunityInput requires name, category, language, full Discord username, description, logo, and Discord link', () => {
  const missing = validateCommunityInput({
    discordUrl: 'https://discord.gg/alpinesquad',
  });
  assert.equal(missing.ok, false);
  if (!missing.ok) {
    assert.ok(missing.fieldErrors.name);
    assert.ok(missing.fieldErrors.category);
    assert.ok(missing.fieldErrors.language);
    assert.ok(missing.fieldErrors.ownerName);
    assert.ok(missing.fieldErrors.description);
    assert.ok(missing.fieldErrors.logoDataUrl);
  }

  const validMinimal = validateCommunityInput({
    discordUrl: 'https://discord.gg/alpinesquad',
    name: 'Alpine Unit',
    category: 'Roleplay',
    language: 'Español',
    ownerName: 'alpine_lead',
    description: 'Dedicated mountain search and rescue roleplay squad.',
    logoDataUrl: 'data:image/png;base64,iVBORw0KGgo=',
  });
  assert.equal(validMinimal.ok, true);
  if (validMinimal.ok) {
    assert.equal(validMinimal.data.ownerName, '@alpine_lead');
    assert.equal(validMinimal.data.language, 'Español');
    assert.equal(validMinimal.data.robloxUrl, null);
    assert.equal(validMinimal.data.websiteUrl, null);
    assert.equal(validMinimal.data.socialUrl, null);
  }

  for (const cat of ['Roleplay', 'Casual', 'Content', 'Other']) {
    const res = validateCommunityInput({
      discordUrl: 'https://discord.gg/alpinesquad',
      name: 'Unit',
      category: cat,
      language: 'English',
      ownerName: 'lead_user',
      description: 'Valid mountain rescue faction description.',
      logoDataUrl: 'https://example.com/logo.png',
    });
    assert.equal(res.ok, true, `Expected category ${cat} to be allowed`);
  }

  for (const removed of ['Military', 'Rescue', 'Survival', 'Events']) {
    const res = validateCommunityInput({
      discordUrl: 'https://discord.gg/alpinesquad',
      name: 'Unit',
      category: removed,
      language: 'English',
      ownerName: 'lead_user',
      description: 'Valid mountain rescue faction description.',
      logoDataUrl: 'https://example.com/logo.png',
    });
    assert.equal(res.ok, false, `Expected removed category ${removed} to be rejected`);
  }
});

test('validateOwnershipRequestInput checks full Discord username and proof note', () => {
  assert.equal(
    validateOwnershipRequestInput({
      requesterName: 'squad_lead',
      proofNote: 'I am the server owner on Discord (@squad_lead) and can verify in #staff-help.',
    }).ok,
    true
  );
  assert.equal(
    validateOwnershipRequestInput({ requesterName: 'Bad Name With Spaces', proofNote: 'I am the owner of this server and can prove it.' }).ok,
    false
  );
});
