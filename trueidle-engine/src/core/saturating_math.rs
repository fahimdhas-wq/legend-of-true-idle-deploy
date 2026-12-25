// saturating_math.rs — saturating arithmetic helpers (Rust port of Kotlin SaturatingMath)

#[inline]
pub fn saturating_add(a: i64, b: i64) -> i64 {
    a.checked_add(b).unwrap_or(i64::MAX)
}

#[inline]
pub fn saturating_sub(a: i64, b: i64) -> i64 {
    a.checked_sub(b).unwrap_or(i64::MIN)
}

#[inline]
pub fn saturating_mul(a: i64, b: i64) -> i64 {
    a.checked_mul(b).unwrap_or(i64::MAX)
}

#[inline]
pub fn saturating_add_non_negative(a: i64, b: i64) -> i64 {
    if b < 0 {
        return a;
    }
    a.saturating_add(b)
}

#[inline]
pub fn saturating_add_non_negative_int(a: i64, b: i64) -> i64 {
    if b < 0 {
        return a.max(0);
    }
    a.saturating_add(b).max(0)
}
