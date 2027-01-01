import type { SortState } from '../hooks/useSorter';
import { getSortData } from '../hooks/useSorter';

describe('Table.sortData', () => {
  type Row = { group: number; value: number; nodes?: Row[] };

  it('resolves the comparator once across nested rows', () => {
    const compare = (a: Row, b: Row) => a.value - b.value;
    const getSorter = jest.fn(() => ({ compare }));
    const states: SortState<Row>[] = [
      {
        key: 'value',
        column: {
          get sorter() {
            return getSorter();
          },
        },
        sortOrder: 'ascend',
        multiplePriority: false,
      },
    ];
    const nodes = [
      { group: 0, value: 2 },
      { group: 0, value: 1 },
    ];
    const rows: Row[] = [
      { group: 1, value: 4, nodes },
      { group: 2, value: 3, nodes: [] },
    ];

    const sorted = getSortData(rows, states, 'nodes');
    expect(sorted).toEqual([rows[1], { ...rows[0], nodes: [nodes[1], nodes[0]] }]);
    expect(getSorter).toHaveBeenCalledTimes(1);
    expect(nodes.map((row) => row.value)).toEqual([2, 1]);
  });

  it('applies the same multiple priorities and directions to every level', () => {
    const states: SortState<Row>[] = [
      {
        key: 'value',
        column: { sorter: (a, b) => a.value - b.value },
        sortOrder: 'descend',
        multiplePriority: 1,
      },
      {
        key: 'group',
        column: { sorter: { compare: (a, b) => a.group - b.group } },
        sortOrder: 'ascend',
        multiplePriority: 2,
      },
    ];
    const rows: Row[] = [
      { group: 2, value: 3 },
      { group: 1, value: 1 },
      { group: 1, value: 2 },
    ];
    const sorted = getSortData([{ ...rows[0], nodes: rows }, rows[1]], states, 'nodes');
    expect(sorted).toEqual([rows[1], { ...rows[0], nodes: [rows[2], rows[1], rows[0]] }]);
    expect(states[0].key).toBe('value');
  });
});
