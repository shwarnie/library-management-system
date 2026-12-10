import { Transform } from 'class-transformer';

/**
 * Trims and lowercases an email before validation and persistence.
 *
 * The database stores emails as typed, and `findUnique` is case-sensitive in
 * Postgres, so without this a sign-in typed as "Reader@Example.com" would fail
 * with a 401 even though "reader@example.com" exists.
 */
export function NormalizeEmail(): PropertyDecorator {
  return Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  );
}
