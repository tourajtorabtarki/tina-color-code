// Tina version: same program, fixed color + stable ID per part.

// [elm_data | yellow] input data
const NUMBERS: [i32; 5] = [3, 1, 4, 1, 5];

// [elm_calc | green] calculation
fn calculate() -> (i32, i32, i32, i32) {
    let mut total = 0;
    let mut smallest = NUMBERS[0];
    let mut largest = NUMBERS[0];
    let mut even = 0;
    for n in NUMBERS {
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
    (total, smallest, largest, even)
}

// [elm_display | blue] display result
fn display(result: (i32, i32, i32, i32)) {
    let (total, smallest, largest, even) = result;
    println!("count={}", NUMBERS.len());
    println!("sum={}", total);
    println!("min={}", smallest);
    println!("max={}", largest);
    println!("even={}", even);
}

fn main() {
    display(calculate());
}
