import test from 'node:test';
import assert from 'node:assert/strict';
import { OfflineActivationManager } from '../src/lib/offlineActivation';

test('OfflineActivationManager accepts all 3 daily activation sequences for Nov 28, 2026 (Term 03)', () => {
  const nov28 = new Date('2026-11-28T12:00:00');

  // Sequence 1: current date | year | Term | DateOfBirth -> 2820260301161996
  assert.equal(OfflineActivationManager.validateCode('2820260301161996', nov28), true);
  assert.equal(OfflineActivationManager.validateCode('28|2026|03|01161996', nov28), true);

  // Sequence 2: DateOfBirth | Term | year | Current Date -> 0116199603202628 (and with trailing DOB)
  assert.equal(OfflineActivationManager.validateCode('0116199603202628', nov28), true);
  assert.equal(OfflineActivationManager.validateCode('01161996|03|2026|28', nov28), true);
  assert.equal(OfflineActivationManager.validateCode('011619960320262801161996', nov28), true);

  // Sequence 3: Date | Term | DateOfBirth | Term | Date | Year -> 28030116199603282026
  assert.equal(OfflineActivationManager.validateCode('28030116199603282026', nov28), true);
  assert.equal(OfflineActivationManager.validateCode('28|03|01161996|03|28|2026', nov28), true);

  // Rejects invalid random numbers or wrong dates
  assert.equal(OfflineActivationManager.validateCode('123456', nov28), false);
  assert.equal(OfflineActivationManager.validateCode('2720260301161996', nov28), false);
  assert.equal(OfflineActivationManager.validateCode('2820260101161996', nov28), false);
  assert.equal(OfflineActivationManager.validateCode('', nov28), false);
});

test('OfflineActivationManager adapts Term number dynamically across Term 01 and Term 02', () => {
  const feb14 = new Date('2026-02-14T12:00:00'); // First Term 2026 -> 01
  assert.equal(OfflineActivationManager.validateCode('1420260101161996', feb14), true);
  assert.equal(OfflineActivationManager.validateCode('0116199601202614', feb14), true);
  assert.equal(OfflineActivationManager.validateCode('14010116199601142026', feb14), true);

  const jun05 = new Date('2026-06-05T12:00:00'); // Second Term 2026 -> 02
  assert.equal(OfflineActivationManager.validateCode('0520260201161996', jun05), true);
  assert.equal(OfflineActivationManager.validateCode('0116199602202605', jun05), true);
  assert.equal(OfflineActivationManager.validateCode('05020116199602052026', jun05), true);
});
