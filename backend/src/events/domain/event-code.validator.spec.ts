import {
  assertUniqueEventCode,
  EventCodeExistsFn,
} from './event-code.validator.js';

describe('assertUniqueEventCode (domain)', () => {
  it('accepts a valid new event code', async () => {
    const exists: EventCodeExistsFn = jest.fn().mockResolvedValue(false);

    await expect(
      assertUniqueEventCode('EVT-2026-01', exists),
    ).resolves.toBeUndefined();
    expect(exists).toHaveBeenCalledWith('EVT-2026-01');
  });

  it('rejects a duplicate event code', async () => {
    const exists: EventCodeExistsFn = jest.fn().mockResolvedValue(true);

    await expect(
      assertUniqueEventCode('EVT-DUP-01', exists),
    ).rejects.toThrow(/already exists/i);
  });

  it('rejects an empty or whitespace-only code', async () => {
    const exists: EventCodeExistsFn = jest.fn().mockResolvedValue(false);

    await expect(assertUniqueEventCode('   ', exists)).rejects.toThrow(
      /event code/i,
    );
  });
});