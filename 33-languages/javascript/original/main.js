const numbers = [3, 1, 4, 1, 5];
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
console.log(`count=${numbers.length}`);
console.log(`sum=${total}`);
console.log(`min=${smallest}`);
console.log(`max=${largest}`);
console.log(`even=${even}`);
