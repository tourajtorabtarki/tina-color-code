# Tina World Systems
# Tina AI Brain — same program, fixed color + stable ID per part.
# [elm_data | yellow] input data
def data():
    return [3, 1, 4, 1, 5, 9, 2, 6]

# [elm_calc | green] calculation
def calculate(numbers):
    total, smallest, largest, even = 0, numbers[0], numbers[0], 0
    for n in numbers:
        total += n
        smallest = min(smallest, n)
        largest = max(largest, n)
        even += n % 2 == 0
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
