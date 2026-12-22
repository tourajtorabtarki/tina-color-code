public class Main {
    public static void main(String[] args) {
        int[] numbers = {3, 1, 4, 1, 5};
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
        System.out.println("count=" + numbers.length);
        System.out.println("sum=" + total);
        System.out.println("min=" + smallest);
        System.out.println("max=" + largest);
        System.out.println("even=" + even);
    }
}
