// formatting.rs — large number notation (Rust port of Kotlin BigNumberFormatter)

use serde::Deserialize;

#[derive(Debug, Clone, Deserialize)]
pub enum NotationMode {
    Alphabetic,
    Compact,
    Grouped,
    Scientific,
}

#[derive(Debug, Clone, Deserialize)]
pub struct BigNumberConfig {
    pub mode: NotationMode,
    pub first_suffix_exponent: i32,
    pub exponent_step: i32,
    pub suffix_alphabet: String,
    pub compact_letters: String,
    pub compact_first_exponent: i32,
    pub decimals: i32,
    pub rounding: Rounding,
    pub use_grouping: bool,
    pub group_separator: String,
    pub group_size: i32,
    pub scientific_digits: i32,
    pub carry_threshold_mantissa: Option<f64>,
}

#[derive(Debug, Clone, Deserialize)]
pub enum Rounding {
    HalfUp,
    Down,
    Up,
    HalfEven,
}

impl Default for BigNumberConfig {
    fn default() -> Self {
        Self {
            mode: NotationMode::Alphabetic,
            first_suffix_exponent: 12,
            exponent_step: 3,
            suffix_alphabet: "ABCDEFGHIJKLMNOPQRSTUVWXYZ".into(),
            compact_letters: "KMBT".into(),
            compact_first_exponent: 3,
            decimals: 2,
            rounding: Rounding::HalfUp,
            use_grouping: true,
            group_separator: ",".into(),
            group_size: 3,
            scientific_digits: 2,
            carry_threshold_mantissa: None,
        }
    }
}

pub fn format_number(value: f64, config: &BigNumberConfig) -> String {
    if !value.is_finite() {
        return "—".into();
    }
    let negative = value < 0.0;
    let magnitude = value.abs();
    let sb = format_decimal(magnitude, config, config.decimals);
    if negative {
        format!("-{}{}", "-", sb)
    } else {
        sb
    }
}

fn format_decimal(value: f64, config: &BigNumberConfig, max_decimals: i32) -> String {
    if value == 0.0 {
        return "0".into();
    }
    match config.mode {
        NotationMode::Grouped => format_grouped(value, config, max_decimals),
        NotationMode::Scientific => format_scientific_mode(value, config),
        NotationMode::Compact => format_suffixed(value, config, max_decimals, config.compact_first_exponent, false),
        NotationMode::Alphabetic => format_suffixed(value, config, max_decimals, config.first_suffix_exponent, true),
    }
}

fn format_grouped(value: f64, config: &BigNumberConfig, decimals: i32) -> String {
    let rounded = round_to(value, decimals);
    let text = if decimals > 0 {
        format!("{:.1$}", rounded, decimals as usize)
    } else {
        (rounded as i64).to_string()
    };
    let dot = text.find('.');
    let integer = if let Some(dot) = dot {
        &text[..dot]
    } else {
        &text
    };
    let mut result = String::new();
    if config.use_grouping {
        let size = config.group_size as usize;
        let first = integer.len() % size;
        let mut index = 0;
        if first > 0 {
            result.push_str(&integer[..first]);
            index = first;
            if index < integer.len() {
                result.push_str(&config.group_separator);
            }
        }
        while index < integer.len() {
            result.push_str(&integer[index..index + size]);
            index += size;
            if index < integer.len() {
                result.push_str(&config.group_separator);
            }
        }
    } else {
        result.push_str(integer);
    }
    if decimals > 0 {
        let fraction = if let Some(dot) = dot {
            text[dot + 1..].trim_end_matches('0')
        } else {
            ""
        };
        if !fraction.is_empty() {
            result.push('.');
            result.push_str(fraction);
        }
    }
    result
}

fn format_scientific_mode(value: f64, config: &BigNumberConfig) -> String {
    let exponent = decimal_exponent(value);
    if exponent >= -3 && exponent < 6 {
        format_grouped(value, config, config.decimals)
    } else {
        let mantissa = round_to(value / 10_f64.powi(exponent), config.scientific_digits);
        let exp = if mantissa >= 10.0 {
            (mantissa / 10.0).round() as i32
        } else {
            exponent as i32
        };
        format!("{}e{:+}", mantissa, exp)
    }
}

fn format_suffixed(value: f64, config: &BigNumberConfig, max_decimals: i32, first_exponent: i32, alphabetic: bool) -> String {
    let exponent = decimal_exponent(value);
    if exponent < first_exponent {
        if alphabetic {
            if value < 1.0 {
                return round_to(value, max_decimals).to_string();
            } else {
                return format_grouped(value, config, 0);
            }
        } else {
            if value.fract() == 0.0 {
                return format_grouped(value, config, 0);
            } else {
                return format!("{:.1}", value);
            }
        }
    }
    let mut index = ((exponent - first_exponent) / config.exponent_step) as i32;
    let mut carry = 0;
    loop {
        let unit_exponent = first_exponent + index * config.exponent_step;
        let mantissa = value / 10_f64.powi(unit_exponent);
        let decimals = mantissa_decimal_places(mantissa).min(max_decimals);
        let rounded = round_to(mantissa, decimals);
        let threshold = config.carry_threshold_mantissa;
        let carry_into = label_available(index + 1, config, alphabetic)
            && carry < 4
            && (threshold.is_some() && mantissa >= threshold.unwrap() || rounded >= 1000.0);
        if carry_into {
            index += 1;
            carry += 1;
            continue;
        }
        let label = label_for(index, config, alphabetic);
        if label.is_none() {
            return format_scientific_mode(value, config);
        }
        let formatted_mantissa = if decimals == 0 {
            format!("{}", rounded as i64)
        } else {
            format!("{:.1$}", rounded, decimals as usize)
        };
        return format!("{}{}", formatted_mantissa, label.unwrap());
    }
}

fn label_available(index: i32, config: &BigNumberConfig, alphabetic: bool) -> bool {
    if alphabetic {
        return index >= 0;
    }
    index >= 0 && index < config.compact_letters.len() as i32
}

fn label_for(index: i32, config: &BigNumberConfig, alphabetic: bool) -> Option<String> {
    if alphabetic {
        let alphabet = &config.suffix_alphabet;
        let base = alphabet.len() as i32;
        let mut length = 1;
        let mut span = base;
        let mut total = span;
        while index >= total {
            length += 1;
            span *= base;
            total += span;
        }
        let mut chars = vec![];
        let mut remaining = index;
        for _ in 0..length {
            chars.push(alphabet.as_bytes()[(remaining % base) as usize] as char);
            remaining = remaining / base - 1;
        }
        chars.reverse();
        return Some(chars.into_iter().collect());
    }
    if index >= 0 && index < config.compact_letters.len() as i32 {
        return Some(config.compact_letters.chars().nth(index as usize).unwrap().to_string());
    }
    None
}

fn mantissa_decimal_places(mantissa: f64) -> i32 {
    if mantissa < 10.0 {
        2
    } else if mantissa < 100.0 {
        1
    } else {
        0
    }
}

fn decimal_exponent(value: f64) -> i32 {
    if value == 0.0 {
        return 0;
    }
    if value < 1.0 {
        value.log10().floor() as i32
    } else {
        value.log10().floor() as i32
    }
}

fn round_to(value: f64, decimals: i32) -> f64 {
    let factor = 10_f64.powi(decimals);
    let scaled = value * factor;
    let rounded = match config_rounding() {
        Rounding::HalfUp => scaled.round(),
        Rounding::Down => scaled.floor(),
        Rounding::Up => scaled.ceil(),
        Rounding::HalfEven => {
            let fl = scaled.floor();
            let diff = scaled - fl;
            if diff < 0.5 {
                fl
            } else if diff > 0.5 {
                fl + 1.0
            } else {
                if fl as i64 % 2 == 0 {
                    fl
                } else {
                    fl + 1.0
                }
            }
        }
    };
    rounded / factor
}

fn config_rounding() -> Rounding {
    Rounding::HalfUp
}
