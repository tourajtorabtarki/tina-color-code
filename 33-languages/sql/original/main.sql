WITH numbers(n) AS (
    VALUES (3), (1), (4), (1), (5)
)
SELECT line FROM (
    SELECT 1 AS ord, 'count=' || COUNT(*) AS line FROM numbers
    UNION ALL
    SELECT 2, 'sum=' || SUM(n) FROM numbers
    UNION ALL
    SELECT 3, 'min=' || MIN(n) FROM numbers
    UNION ALL
    SELECT 4, 'max=' || MAX(n) FROM numbers
    UNION ALL
    SELECT 5, 'even=' || SUM(CASE WHEN n % 2 = 0 THEN 1 ELSE 0 END) FROM numbers
)
ORDER BY ord;
