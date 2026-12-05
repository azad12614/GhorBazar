/** Returns the seeded record at this position, or stops the seed with a clear error. */
export function seedRecord<T>(records: T[], index: number): T {
  const record = records[index];
  if (record === undefined) {
    throw new Error(`Seed data has no record at position ${index}`);
  }
  return record;
}
