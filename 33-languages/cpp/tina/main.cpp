// Tina version: same program, fixed color + stable ID per part.
#include <array>
#include <iostream>

// [elm_data | yellow] input data
constexpr std::array<int, 5> NUMBERS = {3, 1, 4, 1, 5};

struct Result {
    int total;
    int smallest;
    int largest;
    int even;
};

// [elm_calc | green] calculation
Result calculate() {
    Result r{0, NUMBERS[0], NUMBERS[0], 0};
    for (int n : NUMBERS) {
        r.total += n;
        if (n < r.smallest) r.smallest = n;
        if (n > r.largest) r.largest = n;
        if (n % 2 == 0) r.even += 1;
    }
    return r;
}

// [elm_display | blue] display result
void display(const Result& r) {
    std::cout << "count=" << NUMBERS.size() << "\n";
    std::cout << "sum=" << r.total << "\n";
    std::cout << "min=" << r.smallest << "\n";
    std::cout << "max=" << r.largest << "\n";
    std::cout << "even=" << r.even << "\n";
}

int main() {
    display(calculate());
    return 0;
}
