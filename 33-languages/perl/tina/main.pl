use strict;
use warnings;

# Tina version: same program, fixed color + stable ID per part.
# [elm_data | yellow] input data
sub data {
    return (3, 1, 4, 1, 5);
}

# [elm_calc | green] calculation
sub calculate {
    my @numbers = @_;
    my $total = 0;
    my $smallest = $numbers[0];
    my $largest = $numbers[0];
    my $even = 0;
    for my $n (@numbers) {
        $total += $n;
        $smallest = $n if $n < $smallest;
        $largest = $n if $n > $largest;
        $even += 1 if $n % 2 == 0;
    }
    return (scalar(@numbers), $total, $smallest, $largest, $even);
}

# [elm_display | blue] display result
sub display {
    my ($count, $total, $smallest, $largest, $even) = @_;
    print "count=$count\n";
    print "sum=$total\n";
    print "min=$smallest\n";
    print "max=$largest\n";
    print "even=$even\n";
}

display(calculate(data()));
