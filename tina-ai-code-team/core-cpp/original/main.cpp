// Tina World Systems
#include <iostream>
#include <vector>
int main() {
    std::vector<int> numbers = {3, 1, 4, 1, 5, 9, 2, 6};
    int sum = 0;
    int min = numbers[0];
    int max = numbers[0];
    int even = 0;
    for (int n : numbers) {
        sum += n;
        if (n < min) min = n;
        if (n > max) max = n;
        if (n % 2 == 0) even += 1;
    }
    std::cout << "count=" << numbers.size() << "\n";
    std::cout << "sum=" << sum << "\n";
    std::cout << "min=" << min << "\n";
    std::cout << "max=" << max << "\n";
    std::cout << "even=" << even << "\n";
    return 0;
}
