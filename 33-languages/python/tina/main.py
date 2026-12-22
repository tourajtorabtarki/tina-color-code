# Tina version: same program, fixed color + stable ID per part.
# [elm_data | yellow] input data
def data():
    return [3, 1, 4, 1, 5]

# [elm_calc | green] calculation
def calculate(numbers):
    total = 0
    smallest = numbers[0]
    largest = numbers[0]
    even = 0
    for n in numbers:
        total += n
        if n < smallest:
            smallest = n
        if n > largest:
            largest = n
        if n % 2 == 0:
            even += 1
    return len(numbers), total, smallest, largest, even

# [elm_display | blue] display result
def display(result):
    count, total, smallest, largest, even = result
    print(f"count={count}")
    print(f"sum={total}")
    print(f"min={smallest}")
    print(f"max={largest}")
    print(f"even={even}")

display(calculate(data()))
