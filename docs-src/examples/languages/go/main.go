// Copyright (c) 2026 Tymofii Pidlisnyi
// SPDX-License-Identifier: Apache-2.0

// Verifies records the TypeScript SDK signed, with the Go SDK.
// Usage: go run . <artifacts.json>
package main

import (
	"encoding/json"
	"fmt"
	"os"
	"time"

	"github.com/aeoess/agent-passport-go/delegation"
	"github.com/aeoess/agent-passport-go/passport"
	"github.com/aeoess/agent-passport-go/receiptcore"
	"github.com/aeoess/agent-passport-go/types"
)

type pair[T any] struct {
	Good    T `json:"good"`
	Altered T `json:"altered"`
}

// A second reading of the same delegation, with every member kept. VerifyDelegationRaw takes this.
type rawDelegations struct {
	Delegation pair[map[string]any] `json:"delegation"`
}

type artifacts struct {
	Now        string                        `json:"now"`
	Keys       map[string]string             `json:"keys"`
	Issuer     string                        `json:"issuer"`
	Decision   pair[receiptcore.ReceiptV1]   `json:"decision_v1"`
	Result     pair[receiptcore.ReceiptV1]   `json:"result_v1"`
	Passport   pair[passport.SignedPassport] `json:"passport"`
	Delegation pair[types.Delegation]        `json:"delegation"`
}

func show[T any](name string, p pair[T], check func(T) bool) {
	fmt.Printf("go %s {\"good\": %t, \"altered\": %t}\n", name, check(p.Good), check(p.Altered))
}

func main() {
	raw, err := os.ReadFile(os.Args[1])
	if err != nil {
		panic(err)
	}
	var data artifacts
	if err := json.Unmarshal(raw, &data); err != nil {
		panic(err)
	}
	now, err := time.Parse(time.RFC3339, data.Now)
	if err != nil {
		panic(err)
	}
	key := func(signer, _, _ string) (string, bool) { k, ok := data.Keys[signer]; return k, ok }
	receipt := func(r receiptcore.ReceiptV1) bool { return receiptcore.VerifyReceiptV1(r, key).Valid }
	show("decision_v1", data.Decision, receipt)
	show("result_v1", data.Result, receipt)
	show("passport", data.Passport, func(p passport.SignedPassport) bool {
		return passport.VerifyPassport(p, passport.VerifyPassportOptions{TrustedIssuers: []string{data.Issuer}, Now: data.Now}).Valid
	})
	show("delegation", data.Delegation, func(d types.Delegation) bool { return delegation.VerifyDelegationAt(d, now) == nil })
	var raws rawDelegations
	if err := json.Unmarshal(raw, &raws); err != nil {
		panic(err)
	}
	show("delegation_raw_signature_only", raws.Delegation, delegation.VerifyDelegationRaw)
}
