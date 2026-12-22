// Tina World Systems
fn main() {
    let numbers = [3, 1, 4, 1, 5, 9, 2, 6];
    let mut sum = 0;
    let mut min = numbers[0];
    let mut max = numbers[0];
    let mut even = 0;
    for n in numbers {
        sum += n;
        if n < min { min = n; }
        if n > max { max = n; }
        if n % 2 == 0 { even += 1; }
    }
    println!("count={}", numbers.len());
    println!("sum={}", sum);
    println!("min={}", min);
    println!("max={}", max);
    println!("even={}", even);
}
