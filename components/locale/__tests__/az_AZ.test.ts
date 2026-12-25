import azAZ from '../az_AZ';

describe('Locale az_AZ', () => {
  it('asks for times, not dates, in the TimePicker range placeholder', () => {
    expect(azAZ.TimePicker?.rangePlaceholder).toEqual(['Başlama vaxtı', 'Bitmə vaxtı']);
  });

  it('translates the Transfer item unit', () => {
    expect(azAZ.Transfer?.itemUnit).toBe('element');
    expect(azAZ.Transfer?.itemsUnit).toBe('element');
  });
});
