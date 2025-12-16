-- SQL query to select batches for a product ordered by production_date ASC (FIFO)
SELECT b.*
FROM batches b
WHERE b.product_id = $1  -- Parameter for product ID
ORDER BY b.production_date ASC;