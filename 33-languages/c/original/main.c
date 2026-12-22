#include <stdio.h>

int main(void) {
    int numbers[] = {3, 1, 4, 1, 5};
    int count = 5;
    int total = 0;
    int smallest = numbers[0];
    int largest = numbers[0];
    int even = 0;
    for (int i = 0; i < count; i++) {
        int n = numbers[i];
        total += n;
        if (n < smallest) smallest = n;
        if (n > largest) largest = n;
        if (n % 2 == 0) even += 1;
    }
    printf("count=%d\n", count);
    printf("sum=%d\n", total);
    printf("min=%d\n", smallest);
    printf("max=%d\n", largest);
    printf("even=%d\n", even);
    return 0;
}
