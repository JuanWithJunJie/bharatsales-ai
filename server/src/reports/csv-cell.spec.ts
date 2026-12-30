import { csvCell } from './reports.service';

describe('csvCell', () => {
  it('quotes commas, quotes and newlines', () => {
    expect(csvCell('Sharma, Sons')).toBe('"Sharma, Sons"');
    expect(csvCell('5" pipe')).toBe('"5"" pipe"');
    expect(csvCell(null)).toBe('');
  });

  it.each(['=HYPERLINK("http://x.test","Open")', '+cmd', '-2+3', '@SUM(A1)', '\tTab'])(
    'keeps %s from running as a spreadsheet formula',
    (value) => {
      expect(csvCell(value).replace(/^"/, '')).toMatch(/^'/);
    },
  );

  it('leaves numbers and ordinary text alone', () => {
    expect(csvCell(-500)).toBe('-500');
    expect(csvCell('-500.25')).toBe('-500.25');
    expect(csvCell('Test Outlet')).toBe('Test Outlet');
    expect(csvCell('2026-12-30')).toBe('2026-12-30');
  });
});
