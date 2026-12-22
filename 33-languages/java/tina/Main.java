// Tina version: same program, fixed color + stable ID per part.
public class Main {
    // [elm_data | yellow] input data
    static final int[] NUMBERS = {3, 1, 4, 1, 5};

    // [elm_calc | green] calculation
    static int[] calculate() {
        int total = 0;
        int smallest = NUMBERS[0];
        int largest = NUMBERS[0];
        int even = 0;
        for (int n : NUMBERS) {
            total += n;
            if (n < smallest) smallest = n;
            if (n > largest) largest = n;
            if (n % 2 == 0) even += 1;
        }
        return new int[] {NUMBERS.length, total, smallest, largest, even};
    }

    // [elm_display | blue] display result
    static void display(int[] r) {
        System.out.println("count=" + r[0]);
        System.out.println("sum=" + r[1]);
        System.out.println("min=" + r[2]);
        System.out.println("max=" + r[3]);
        System.out.println("even=" + r[4]);
    }

    public static void main(String[] args) {
        display(calculate());
    }
}
