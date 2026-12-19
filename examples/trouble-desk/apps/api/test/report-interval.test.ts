import { test } from 'node:test';
import assert from 'node:assert/strict';
import { reportInterval } from '../../web/src/report-interval';

test('report bounds include the whole selected local day across DST changes', () => {
  const previousTimezone = process.env.TZ;
  process.env.TZ = 'America/New_York';
  try {
    assert.deepEqual(reportInterval('2026-03-08', '2026-03-08'), {
      start: '2026-03-08T05:00:00.000Z',
      end: '2026-03-09T04:00:00.000Z',
    });
    assert.deepEqual(reportInterval('2026-11-01', '2026-11-01'), {
      start: '2026-11-01T04:00:00.000Z',
      end: '2026-11-02T05:00:00.000Z',
    });
    assert.deepEqual(reportInterval('2026-12-17', '2026-12-18'), {
      start: '2026-12-17T05:00:00.000Z',
      end: '2026-12-19T05:00:00.000Z',
    });
  } finally {
    if (previousTimezone === undefined) delete process.env.TZ;
    else process.env.TZ = previousTimezone;
  }
});
