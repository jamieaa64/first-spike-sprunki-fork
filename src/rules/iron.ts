// Before cheap steel the same trade ran on iron. Only the words differ: the cargo
// is stored as Steel and the industry as a steel mill in every year.
export const steelYear = 1870
export const called = (text: string, year: number) =>
  year >= steelYear
    ? text
    : text
        .replace(/\ba steel\b/g, 'an iron')
        .replace(/\bsteel mill\b/g, 'ironworks')
        .replace(/\bSteel mill\b/g, 'Ironworks')
        .replace(/\biron mill\b/g, 'ironworks')
        .replace(/\bsteel\b/g, 'iron')
        .replace(/\bSteel\b/g, 'Iron')
