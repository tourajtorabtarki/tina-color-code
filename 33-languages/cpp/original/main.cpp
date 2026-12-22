#include <iostream>
#include <vector>

int main() {
    std::vector<int> numbers = {3, 1, 4, 1, 5};
    int total = 0;
    int smallest = numbers[0];
    int largest = numbers[0];
    int even = 0;
    for (int n : numbers) {
        total += n;
        if (n < smallest) smallest = n;
        if (n > largest) largest = n;
        if (n % 2 == 0) even += 1;
    }
    std::cout << "count=" << numbers.size() << "\n";
    std::cout << "sum=" << total << "\n";
    std::cout << "min=" << smallest << "\n";
    std::cout << "max=" << largest << "\n";
    std::cout << "even=" << even << "\n";
    return 0;
}
