-- Order numbers come from a sequence, so two orders can never get the same one.
CREATE SEQUENCE IF NOT EXISTS order_number_seq;

-- Start after the highest number already used.
SELECT setval(
  'order_number_seq',
  coalesce(max(split_part(order_number, '-', 3)::bigint), 0) + 1,
  false
)
FROM "order"
WHERE order_number ~ '^ORD-[0-9]{6}-[0-9]+$';
