fn main() {
    let numbers = [3, 1, 4, 1, 5];
    let mut total = 0;
    let mut smallest = numbers[0];
    let mut largest = numbers[0];
    let mut even = 0;
    for n in numbers {
        total += n;
        if n < smallest {
            smallest = n;
        }
        if n > largest {
            largest = n;
        }
        if n % 2 == 0 {
            even += 1;
        }
    }
    println!("count={}", numbers.len());
    println!("sum={}", total);
    println!("min={}", smallest);
    println!("max={}", largest);
    println!("even={}", even);
}
