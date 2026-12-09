# December 9, 2026 — Knocking on the Door refresh

45 players: 27 retained, 18 added, 3 removed. All 30 MLB 40-man rosters and 260 existing prospect identities reviewed; all 45 selected players have no recorded MLB debut.

This is a conditional 2027 arrival watch for the existing league profile universe. No talent rank, published scouting grade, draft valuation or prospect-consensus weight changed. Current roster competition and original performance/scouting dates are distinct.

## Membership changes

Added: Michael Forret, David Davalillo, Wei-En Lin, Joseph Dzierwa, Caden Bodine, Jefferson Rojas, Demetrio Crisantes, Jett Williams, Seaver King, Cam Cannarella, Devin Taylor, Hendry Mendez, Brandon Compton, Xavier Isaac, Bryce Mayer, Jackson Ferris, Jurrangelo Cijntje, Josue Briceno.

- Leo De Vries: Move from the immediate arrival shortlist to recovery monitoring after shoulder surgery. This is a timing and evidence decision; his talent ranking is unchanged.
- Eli Willits: Only 17 saved Double-A PA; sustained advanced-level preparation is a clearer next step than a specific 2027 MLB opening. Talent ranking is unchanged.
- Kemp Alderman: Retain his normal profile but prioritize Cannarella and Compton for this finite watch after comparing the advanced offensive evidence and crowded Miami outfield. Removal is not a new scouting downgrade.

## Evidence and reproducibility

- Evidence_Snapshot.json: condensed official identities, current 40-man members and 1078 unique transaction descriptions from October 28 through December 9. MLB aggregates are counted once. Known MiLB-only counts are separately labeled.
- Editorial_Review.json: individually written role assessments, two development checks and explicitly selected current role competitors for each of the 45 cases.
- Previous_Watch.json: exact prior 30-player public dataset, including historical source dates and competition.
- Changes.json: added and removed identities with reasons.
- Hitter_Sample_Responses.json: frozen official regular-season sample responses. AFL remains a separate existing dataset.
- python scripts/build-door-watch.py replays the frozen review.
- python scripts/build-door-hitter-samples.py replays hitter samples; --refresh recollects official counts.

## Verification

Ten targeted checks pass, covering identity, current club and role competitors, memberships, added and removed ribbons/chapters, tile/list parity, sample denominators and separate AFL handling. The publication build passes. Both offline builders reproduce byte-identical outputs. Production verification follows deployment.

Depth lists are editorial role comparisons, not final lineups. Relevant new foreign signees are not excluded for lacking MLB statistics. A departing incumbent does not promise a prospect an assignment. Non-roster additions and future transactions may alter each route.
