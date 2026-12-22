// Tina World Systems
// Tina AI Core — same program, fixed color + stable ID per part.
#include <iostream>
#include <vector>
#include <array>
// [elm_data | yellow] input data
std::vector<int> data() { return {3, 1, 4, 1, 5, 9, 2, 6}; }
// [elm_calc | green] calculation
std::array<int, 5> calculate(const std::vector<int>& numbers) {
    int sum = 0, min = numbers[0], max = numbers[0], even = 0;
    for (int n : numbers) {
        sum += n;
        if (n < min) min = n;
        if (n > max) max = n;
        if (n % 2 == 0) even += 1;
    }
    return {(int)numbers.size(), sum, min, max, even};
}
// [elm_display | blue] display result
void display(const std::array<int, 5>& r) {
    std::cout << "count=" << r[0] << "\n";
    std::cout << "sum=" << r[1] << "\n";
    std::cout << "min=" << r[2] << "\n";
    std::cout << "max=" << r[3] << "\n";
    std::cout << "even=" << r[4] << "\n";
}
int main() { display(calculate(data())); return 0; }
