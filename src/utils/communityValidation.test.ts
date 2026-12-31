import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateCommunityInput,
  validateDiscordInviteUrl,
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

test('validateLogoSource allows empty, https URLs, and safe small data URLs', () => {
  assert.equal(validateLogoSource('').valid, true);
  assert.equal(validateLogoSource('https://example.com/logo.png').valid, true);
  assert.equal(validateLogoSource('data:image/png;base64,iVBORw0KGgo=').valid, true);
  assert.equal(validateLogoSource('data:image/svg+xml;base64,PHN2Zz4=').valid, false);
  assert.equal(validateLogoSource('javascript:alert(1)').valid, false);
  assert.equal(validateLogoSource('http://example.com/logo.png').valid, false);
});

test('validateCommunityInput requires only Discord link and validates optional fields when provided', () => {
  const discordOnly = validateCommunityInput({
    discordUrl: 'https://discord.gg/alpinesquad',
  });
  assert.equal(discordOnly.ok, true);
  if (discordOnly.ok) {
    assert.equal(discordOnly.data.name, 'Community Faction');
    assert.equal(discordOnly.data.category, 'Other');
    assert.equal(discordOnly.data.description, '');
    assert.equal(discordOnly.data.ownerName, '');
  }

  const invalid = validateCommunityInput({
    name: 'A'.repeat(85),
    description: 'B'.repeat(510),
    category: 'InvalidCat',
    discordUrl: 'https://notdiscord.com/x',
    ownerName: 'C'.repeat(65),
    robloxUrl: 'http://insecure.example',
  });
  assert.equal(invalid.ok, false);
  if (!invalid.ok) {
    assert.ok(invalid.fieldErrors.name);
    assert.ok(invalid.fieldErrors.description);
    assert.ok(invalid.fieldErrors.category);
    assert.ok(invalid.fieldErrors.discordUrl);
    assert.ok(invalid.fieldErrors.ownerName);
    assert.ok(invalid.fieldErrors.robloxUrl);
  }

  for (const cat of ['Roleplay', 'Casual', 'Content', 'Other']) {
    const res = validateCommunityInput({
      discordUrl: 'https://discord.gg/alpinesquad',
      category: cat,
    });
    assert.equal(res.ok, true, `Expected category ${cat} to be allowed`);
  }

  for (const removed of ['Military', 'Rescue', 'Survival', 'Events']) {
    const res = validateCommunityInput({
      discordUrl: 'https://discord.gg/alpinesquad',
      category: removed,
    });
    assert.equal(res.ok, false, `Expected removed category ${removed} to be rejected`);
  }
});

test('validateOwnershipRequestInput checks required lengths', () => {
  assert.equal(
    validateOwnershipRequestInput({
      requesterName: 'SquadLead',
      proofNote: 'I am the server owner on Discord (@squadlead) and can verify in #staff-help.',
    }).ok,
    true
  );
  assert.equal(
    validateOwnershipRequestInput({ requesterName: 'A', proofNote: 'short' }).ok,
    false
  );
});
