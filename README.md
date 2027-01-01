# E.ON Next Dashboard Cards — v0.2.0 beta

Two unofficial Home Assistant community cards in one installation. Track your account balance and payment history, or estimate weekly Next Drive Pledge Connected rewards. Use either card independently. No supplier credentials or external requests are made by the cards. Open preview.html locally for fictional examples with a fixed demo week. Use only the JS file for Home Assistant.

**Beta:** Both visual editors have been checked in Home Assistant with sample data, but live account matching remains unverified. Compare figures with your E.ON Next account and report mismatches. Not affiliated with E.ON Next or the integration developers.

## Screenshots

Example data shown for illustration.

| E.ON Next Account | E.ON Next Rewards |
| :---: | :---: |
| ![E.ON Next Account](eon-account.png) | ![E.ON Next Rewards](eon-rewards.png) |

## Installation

### HACS / Marketplace custom repository
Once this repository is public, open HACS, choose Custom repositories from the three-dot menu, enter https://github.com/peterbuch4/eon-next-dashboard-cards and choose Dashboard (or Lovelace, depending on your version). Download the card and refresh Home Assistant. This is a custom repository installation; default Marketplace listing is not guaranteed.

### Manual installation
1. Copy eon-next-dashboard-cards.js to /config/www/eon-next-dashboard-cards.js. If you created www for the first time, restart Home Assistant.
2. In Settings → Dashboards → three-dot menu → Resources (advanced mode), add /local/eon-next-dashboard-cards.js?v=0.2.0 as a JavaScript module. Refresh your browser.
3. Edit a dashboard → Add card. Choose the card from the picker or paste each example separately using Manual. Replace all fictional data with your figures or entity IDs from Developer Tools → States.

Use only one installation method; do not add duplicate resources.

## Account
~~~yaml
type: custom:eon-next-account
balance: 386.42
monthly_dd: 85
next_payment: "1 Jan"
history:
  - {month: Oct, balance: 430}
  - {month: Nov, balance: 415}
  - {month: Dec, balance: 386.42}
transactions:
  - {date: "18 Dec", description: Energy statement, amount: -113.58}
  - {date: "1 Dec", description: Direct Debit, amount: 85}
~~~
For automatic updates replace balance, monthly_dd and next_payment individually with balance_entity, monthly_dd_entity and next_payment_entity. For example, balance_entity: sensor.your_account_balance. Use pounds, positive credit and negative debt. Check sign and units on your integration. Annual projection assumes 12 equal payments. History is manual, oldest first, one entry per month. Transactions are manual, newest first.

## Rewards
~~~yaml
type: custom:eon-next-rewards
charge_dates: ["2026-12-21", "2026-12-23", "2026-12-25"]
reward_history:
  - {week: "2026-12-14", amount: 4}
  - {week: "2026-12-07", amount: 3}
~~~
Replace dates with qualifying start dates for the current UK Monday–Sunday week, or replace charge_dates with charge_dates_entity: input_text.eon_charge_dates containing comma-separated YYYY-MM-DD dates. Missing data shows a dash. An explicit empty list means zero days. Record one confirmed amount per Monday in reward_history. Month totals group by Monday, excluding the estimate unless recorded.

Only for Next Drive Pledge Connected. Enter eligible sessions only. The card cannot validate app control, charging duration, energy, boosts, eligibility or weekend power draw. For the £4 tier it assumes a qualifying weekend start includes weekend charging. Overnight sessions spanning Friday and Saturday may need manual reconciliation. Check your E.ON app and statement for actual credit.
https://www.eonnext.com/policies/terms-and-conditions

## Visual editors in 0.2.0
Open Edit on either card. Choose a sensor by typing its entity ID or select a suggested match. Clear the entity field to use a manual value. Click outside the field to apply changes, then save. Existing cards keep their configuration. When creating a card via the picker, a single matching E.ON balance sensor in GBP or £ is preselected. Renamed sensors may require manual selection. Check the account, currency and sign before saving.

- https://github.com/savagelands-net/homeassistant-eon-next exposes current balance and latest Direct Debit when available. The last amount is an optional estimate of regular payments. The last payment date is never used as the next date.
- https://github.com/markgraham924/eon-next-v2 exposes account balances. Matching uses the entity name or platform when present.
- An EV energy reading alone cannot confirm a qualifying session. Use confirmed dates or a helper. No supplier login is required by the cards.

## Upgrade from 0.1.2
Overwrite the single JS file, edit the existing resource URL to /local/eon-next-dashboard-cards.js?v=0.2.0 and refresh. Do not add a duplicate resource. Test both editors on a private dashboard. Keep the previous JS for rollback.

## Beta feedback and troubleshooting
Local tests: node test.cjs (mock Home Assistant, Node 22+). Check balances, currency, signs, dates, and rewards estimates against the supplier app. Report issues with your Home Assistant version, card version, tariff type and redacted screenshots or entity details. Never share passwords, tokens, account or meter IDs or other personal data.

## Support development

If you find these cards useful and would like to support future development, you are welcome to buy me a coffee. Contributions are entirely optional and the cards will always remain free.

[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20me%20a%20coffee-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/peterbuch4)
