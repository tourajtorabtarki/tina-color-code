// Tina World Systems
// Tina AI Structure — same program, fixed color + stable ID per part.
// [elm_data | yellow] input data
function data(): number[] { return [3, 1, 4, 1, 5, 9, 2, 6]; }
// [elm_calc | green] calculation
function calculate(numbers: number[]): number[] {
  let sum = 0, min = numbers[0], max = numbers[0], even = 0;
  for (const n of numbers) {
    sum += n;
    if (n < min) min = n;
    if (n > max) max = n;
    if (n % 2 === 0) even += 1;
  }
  return [numbers.length, sum, min, max, even];
}
// [elm_display | blue] display result
function display(r: number[]): void {
  console.log(`count=${r[0]}`);
  console.log(`sum=${r[1]}`);
  console.log(`min=${r[2]}`);
  console.log(`max=${r[3]}`);
  console.log(`even=${r[4]}`);
}
display(calculate(data()));
