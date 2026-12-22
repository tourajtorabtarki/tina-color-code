// Tina World Systems
const numbers: number[] = [3, 1, 4, 1, 5, 9, 2, 6];
let sum = 0;
let min = numbers[0];
let max = numbers[0];
let even = 0;
for (const n of numbers) {
  sum += n;
  if (n < min) min = n;
  if (n > max) max = n;
  if (n % 2 === 0) even += 1;
}
console.log(`count=${numbers.length}`);
console.log(`sum=${sum}`);
console.log(`min=${min}`);
console.log(`max=${max}`);
console.log(`even=${even}`);
