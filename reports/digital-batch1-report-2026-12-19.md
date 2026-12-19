# Building Agent Report — Digital & AI World First Tools (Sat 19 Dec 2026)

## Status: STAGED, not live
Tools #136–#137 are built in source and staged for the **Sat 19 Dec 2026
16:00 PKT sync**. They go live only after Zain's Approve tap. Nothing was
deployed, published, signed up for, or purchased. ToolForgeHub branding and
the existing canonical/base URL (https://xain1818.github.io/khansaab) are
unchanged; Miroriva cutover untouched.

- Site: **135 → 137 tools**, sitemap **154 → 159 URLs**
  (137 tools + 12 hubs + categories + blog + 1 guide + 6 info + home)
- New family categories + hubs: **Digital Money & Crypto** (1 tool) and
  **Internet & Digital Network** (1 tool), plus the **Digital & AI World**
  umbrella hub (10 tools: 8 AI World + 1 crypto + 1 network).
  Homepage filters (20 categories), search, hub tiles, categories index
  (12 tiles), breadcrumbs (All tools › Digital & AI World › family › tool),
  star/favourites and related links all agree.
- Full **25 languages** (T106 pack + UI_T21 category/hub names;
  machine-authored translations, placeholder-validated, **not
  native-speaker reviewed**), including the red secret warning; addresses
  and IPs stay LTR-isolated on RTL pages (Urdu checked).
- Exact keyword = title/H1/slug/meta for both tools; unique original icons;
  no internal/process copy and no "25 languages" marketing on public pages.

## Tool #136 — Bitcoin Wallet Address Validator
`bitcoin-wallet-address-validator` (Digital Money & Crypto, Rank 1)
- Public address only. Red warning above the box in all 25 languages:
  never paste a seed phrase or private key into any website.
- Validates Base58Check (double-SHA-256 checksum), bech32 (BIP-173, v0)
  and bech32m (BIP-350, v1+ Taproot/future witness), P2PKH/P2SH/P2WPKH/
  P2WSH/P2TR, testnet and regtest, uppercase bech32, BIP-21 `bitcoin:`
  links (amount/label shown as not checked), expected-network mismatch
  flag, known burn-address warning (checksum-verified list of 2).
- SHA-256 is a small in-browser implementation proven against standard
  test vectors (empty, "abc", long vector) and every worked address;
  no network calls, nothing stored.
- **Secret-paste interception:** WIF key, extended private key
  (xprv/yprv/zprv/tprv…), 64-hex possible private key and 12/15/18/21/24-
  word phrases trigger a red STOP banner, the input is wiped, and the
  secret is never echoed, stored, copied, shared or put in a report.
- Graphics-first verdict banner (✓/✗ + words), masked address tiles
  (first/last 6), type/network/encoding, clipboard-swap compare warning.
  Copy/share/print/download reports are masked by default; full-address
  copy only via its own button with a compare warning. Honest limit on
  page: valid ≠ right person, ≠ funds, ≠ safe to send.
- Worked checks: genesis valid P2PKH, last-char typo invalid, BIP-173
  SegWit and BIP-350 Taproot valid, testnet valid and flagged.

## Tool #137 — Subnet Calculator
`subnet-calculator` (Internet & Digital Network, Rank 1)
- Exact IPv4 (integer maths) and IPv6 (BigInt, counts printed in full)
  subnet calculation: CIDR, network, broadcast, first/last usable, mask,
  wildcard, total/usable counts, scope (RFC 1918 private, loopback,
  link-local, public; IPv6 ULA/link-local/documentation/global),
  labelled binary bit-map (network vs host bits, not colour alone),
  equal splits up to 1,024 subnets, CIDR cheat sheet /8–/32.
- CIDR prefix or dotted mask input; non-contiguous masks, leading-zero
  octets, out-of-range values rejected visibly with the previous result
  cleared — never silent clamping.
- Edge cases stated: /31 RFC 3021 (2 usable, no broadcast), /32 host
  route, /0 whole space, IPv6 has no broadcast.
- Pure maths on the typed address: no scanning, ping, host discovery or
  location claims; scope is only a classification of the typed range.
- Worked checks: 192.168.1.130/26 → network .128, broadcast .191,
  62 usable, mask 255.255.255.192; 10.0.0.5/8 → 16,777,214 usable;
  2001:db8:abcd:12::1/48 → 2001:db8:abcd::/48,
  1,208,925,819,614,629,174,706,176 addresses.

## Standards honesty
- Standards checked **19 Dec 2026**: BIP-173/BIP-350 for Bitcoin
  addresses, RFC 1918/RFC 3021 for subnet ranges. Checked date + source
  on each tool, in the result and in the downloadable .txt report;
  registry carries updated/checked 2026-12-19 with 90-day review.
- Both tools added to `observation-list.md`; stale warning appears if
  not rechecked within 90 days (after 19 Mar 2027).
- PDF+QR report for these tools remains queued (.txt report now, as with
  AI World tools); masked BTC report rule is already enforced in .txt.

## Verification evidence
- Prototype package tests: **28/28** (`digital-first-tools-2026-12-19`).
- Rebuild: **137 tools / 159 pages**, core JS 0.43MB, Stage A language
  parity deep-equal (137 tools per language), Stage B 137 tool files.
- verify.mjs: **ALL CHECKS PASSED** (137/137 tool pages in jsdom,
  sitemap 159 with honest lastmod 39/159, hub counts incl. umbrella 10,
  new BTC checks: genesis/Taproot/testnet/typo/secret-wipe/masked/
  breadcrumb; subnet checks: /26, /31, mask contiguity, IPv6 /48).
- Emulator journey (360px phone + 1280px desktop dark, Spanish + Urdu
  RTL, search/filter/star/hubs/categories/reset/secret-wipe/split):
  **43/43 passed**, screenshots inspected visually (phone subnet
  overflow found and fixed, re-shot clean) in
  `digital-batch1-2026-12-19/screenshots/`.
- Journey file: `~/workspace/testing/device-emulator/journey-digital-batch1-2026-12-19.mjs`

## Honest limits
- Emulator/jsdom evidence only. Real-phone, WhatsApp in-app browser and
  Safari re-tap are still owed after the 16:00 sync.
- Category names are the recommended ones from 17 Dec research; formally
  still Zain's decision, reversible in one config before domain cutover.
  Digital Authenticity & Forensics family is not built yet, so the
  umbrella hub lists the three built families only.
- Burn-address list is deliberately tiny (2 checksum-verified addresses);
  translations are machine-authored.

## Next / required from Zain
- Nothing required except the already-planned **16:00 Approve tap**.
- Next ranked (not built): crypto — ethereum address checker, crypto
  profit calculator, crypto QR code generator; network — cidr
  calculator, dns lookup, what is my ip address.
