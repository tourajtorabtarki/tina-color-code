// Tina World Systems
// Tina AI Engine — same program, fixed color + stable ID per part.
// [elm_data | yellow] input data
fn data() -> [i32; 8] { [3, 1, 4, 1, 5, 9, 2, 6] }
// [elm_calc | green] calculation
fn calculate(numbers: [i32; 8]) -> [i32; 5] {
    let (mut sum, mut min, mut max, mut even) = (0, numbers[0], numbers[0], 0);
    for n in numbers {
        sum += n;
        if n < min { min = n; }
        if n > max { max = n; }
        if n % 2 == 0 { even += 1; }
    }
    [numbers.len() as i32, sum, min, max, even]
}
// [elm_display | blue] display result
fn display(r: [i32; 5]) {
    println!("count={}", r[0]);
    println!("sum={}", r[1]);
    println!("min={}", r[2]);
    println!("max={}", r[3]);
    println!("even={}", r[4]);
}
fn main() { display(calculate(data())); }
