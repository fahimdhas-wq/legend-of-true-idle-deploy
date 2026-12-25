// potions.rs — potion and resource helpers

/// Check if a name is a smelted bar (ends with "Bar")
pub fn is_bar(name: &str) -> bool {
    name.ends_with("Bar")
}

pub fn is_ore(name: &str) -> bool {
    crate::core::forging_catalog::is_ore(name)
}
