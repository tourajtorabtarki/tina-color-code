use strict;
use warnings;

my @numbers = (3, 1, 4, 1, 5);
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
print "count=" . scalar(@numbers) . "\n";
print "sum=$total\n";
print "min=$smallest\n";
print "max=$largest\n";
print "even=$even\n";
