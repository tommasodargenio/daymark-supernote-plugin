import {SdkError} from '../src/sdk/noteSdk';

describe('SdkError', () => {
  it('keeps the SDK error code and message', () => {
    const e = new SdkError(107, 'bad rect');
    expect(e.code).toBe(107);
    expect(e.message).toBe('bad rect');
    expect(e).toBeInstanceOf(Error);
  });
});
