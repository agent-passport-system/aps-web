# Copyright (c) 2026 Tymofii Pidlisnyi
# SPDX-License-Identifier: Apache-2.0
# Verifies records the TypeScript SDK signed, with the Python SDK. Usage: python check.py <artifacts.json>
import json
import sys

import agent_passport as aps
from agent_passport import receipt_core as rc
from agent_passport.v2.authority_delegation import verify_authority_delegation
from agent_passport.v2.authority_revocation import verify_authority_revocation

data = json.load(open(sys.argv[1], encoding="utf-8"))
NOW = "2026-10-28T10:00:00.000Z"
BOUNDARY = "did:example:boundary"


def key(signer, _method, _at):
    return data["keys"].get(signer) or {"outcome": "not_found"}


def receipt_key(signer, _key_id, _at):
    return data["keys"].get(signer)


def show(name, check, source=None):
    print("python", name, json.dumps({which: check(data[source or name][which]) for which in ("good", "altered")}))


show("delegation_v1", lambda r: verify_authority_delegation(
    r, now=NOW, resolve_verification_key=key, trust_root=lambda root: root["issuer"] == "did:example:principal",
    resolve_revocation=lambda _r: "active").state)
show("revocation_v1", lambda r: verify_authority_revocation(
    r, data["delegation_v1"]["good"], resolve_verification_key=key).state)
show("decision_v1", lambda r: rc.verify_receipt_v1(r, receipt_key, boundary_identity=BOUNDARY)["status"])
show("result_v1", lambda r: rc.verify_receipt_v1_serialized(json.dumps(r), receipt_key, boundary_identity=BOUNDARY)["status"])
show("decision_binding", lambda r: rc.verify_receipt_with_decision_v1(
    r, data["evidence"], receipt_key, boundary_identity=BOUNDARY)["status"], "decision_v1")
show("passport", lambda r: aps.verify_passport(r, trusted_issuers=[data["issuer"]])["valid"])
show("delegation", lambda r: aps.verify_delegation(r)["valid"])
show("receipt", lambda r: aps.verify_action_receipt(r, data["agent_public_key"])["valid"])
