-- Tina version: same program, fixed color + stable ID per part.
-- [elm_data | yellow] input data
WITH numbers(n) AS (
    VALUES (3), (1), (4), (1), (5)
),
-- [elm_calc | green] calculation
result AS (
    SELECT
        COUNT(*) AS cnt,
        SUM(n) AS total,
        MIN(n) AS smallest,
        MAX(n) AS largest,
        SUM(CASE WHEN n % 2 = 0 THEN 1 ELSE 0 END) AS even
    FROM numbers
)
-- [elm_display | blue] display result
SELECT line FROM (
    SELECT 1 AS ord, 'count=' || cnt AS line FROM result
    UNION ALL SELECT 2, 'sum=' || total FROM result
    UNION ALL SELECT 3, 'min=' || smallest FROM result
    UNION ALL SELECT 4, 'max=' || largest FROM result
    UNION ALL SELECT 5, 'even=' || even FROM result
)
ORDER BY ord;
