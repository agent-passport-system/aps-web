// Copyright (c) 2026 Tymofii Pidlisnyi
// SPDX-License-Identifier: Apache-2.0

//! Verifies records the TypeScript SDK signed, with the Rust crate.
//! Usage: cargo run -- <artifacts.json>

use agent_passport::delegation::verify_delegation;
use agent_passport::passport::{verify_passport, PassportVerifyOptions};
use agent_passport::receipt_core::{verify_receipt_v1, KeyResolution};
use serde_json::Value;

fn show(data: &Value, name: &str, check: impl Fn(&Value) -> bool) {
    println!(
        "rust {name} {{\"good\": {}, \"altered\": {}}}",
        check(&data[name]["good"]),
        check(&data[name]["altered"])
    );
}

fn main() {
    let path = std::env::args().nth(1).expect("artifacts path");
    let data: Value = serde_json::from_slice(&std::fs::read(path).expect("read")).expect("json");
    let now = data["now"].as_str().expect("now");
    let issuers = [data["issuer"].as_str().expect("issuer").to_string()];

    let receipt = |r: &Value| {
        verify_receipt_v1(r, |signer, _, _| match data["keys"][signer].as_str() {
            Some(key) => KeyResolution::Key(key.to_string()),
            None => KeyResolution::Unresolved,
        })
        .valid
    };
    show(&data, "decision_v1", receipt);
    show(&data, "result_v1", receipt);
    show(&data, "passport", |p| {
        let options = PassportVerifyOptions {
            trusted_issuers: &issuers,
            allow_self_signed: false,
            evaluation_time: now,
            allowed_clock_skew_ms: 0,
        };
        verify_passport(p, &options).expect("options").valid
    });
    show(&data, "delegation", |d| verify_delegation(d, now).expect("time").valid);
}
