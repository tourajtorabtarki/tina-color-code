/* Tina version: same program, fixed color + stable ID per part. */
#include <stdio.h>

/* [elm_data | yellow] input data */
static const int NUMBERS[] = {3, 1, 4, 1, 5};
static const int COUNT = 5;

/* [elm_calc | green] calculation */
static void calculate(int *total, int *smallest, int *largest, int *even) {
    *total = 0;
    *smallest = NUMBERS[0];
    *largest = NUMBERS[0];
    *even = 0;
    for (int i = 0; i < COUNT; i++) {
        int n = NUMBERS[i];
        *total += n;
        if (n < *smallest) *smallest = n;
        if (n > *largest) *largest = n;
        if (n % 2 == 0) *even += 1;
    }
}

/* [elm_display | blue] display result */
static void display(int total, int smallest, int largest, int even) {
    printf("count=%d\n", COUNT);
    printf("sum=%d\n", total);
    printf("min=%d\n", smallest);
    printf("max=%d\n", largest);
    printf("even=%d\n", even);
}

int main(void) {
    int total, smallest, largest, even;
    calculate(&total, &smallest, &largest, &even);
    display(total, smallest, largest, even);
    return 0;
}
