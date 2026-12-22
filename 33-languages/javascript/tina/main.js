// Tina version: same program, fixed color + stable ID per part.
// [elm_data | yellow] input data
function data() {
  return [3, 1, 4, 1, 5];
}

// [elm_calc | green] calculation
function calculate(numbers) {
  let total = 0;
  let smallest = numbers[0];
  let largest = numbers[0];
  let even = 0;
  for (const n of numbers) {
    total += n;
    if (n < smallest) smallest = n;
    if (n > largest) largest = n;
    if (n % 2 === 0) even += 1;
  }
  return [numbers.length, total, smallest, largest, even];
}

// [elm_display | blue] display result
function display(result) {
  const [count, total, smallest, largest, even] = result;
  console.log(`count=${count}`);
  console.log(`sum=${total}`);
  console.log(`min=${smallest}`);
  console.log(`max=${largest}`);
  console.log(`even=${even}`);
}

display(calculate(data()));
