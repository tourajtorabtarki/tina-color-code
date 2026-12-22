# Tina World Systems
numbers = [3, 1, 4, 1, 5, 9, 2, 6]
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
print(f"count={len(numbers)}")
print(f"sum={total}")
print(f"min={smallest}")
print(f"max={largest}")
print(f"even={even}")
