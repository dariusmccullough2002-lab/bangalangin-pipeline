# Pipeline site audit — December 30, 2026

Verified against production commit `dff4c18d5d599beda944a11778403a854ac8ee8f`.

- Checked 697 distinct official MLBAM identities across 779 active-section records and screened 1,081 official transactions dated December 9–30. No unexpected MLB debut was found among the 260 ranked prospects.
- Corrected Tink Hence’s MLB affiliation to LAD using the November 25 minor-league signing. Added current destinations for Nathan Taylor (NYY), Ryan Lynch (BOS) and Alex Conover (BOS); original draft organizations remain intact. AZ/ARI and CWS/CHW aliases were normalized for comparisons, not treated as transfers.
- Verified Anthony Calderón (845395) and Jeremi Raymond (834325) using official identity and signing transactions. Bonuses remain attributed reports. Calderón’s official 6 ft 3 in / 200 lb listing supersedes the displayed older height, which remains in history. Raymond has no official height; it stays absent.
- Oda’s December 22 Yomiuri contract now displays as NPB, separately from MLB organization and historical user-confirmed fantasy eligibility. Jurado’s December 17 Samsung renewal is official. Stewart’s reported SoftBank renewal plan remains unconfirmed.
- Added signing-window context: the scheduled January 15 opening is postponed during the lockout. No proposed draft rules, revised ages, canceled agreements or replacement opening dates are assumed.
- Recovered LBPRC and LVBP refreshes after checking both decreased counts against official game logs. All four regular-season league feeds validated. Rebuilt 229 winter profiles (seven more than the saved snapshot), including Joel Ibarra’s verified LAD-to-PIT organization correction. Postseason games are outside the tracker’s stated scope.
- Rendered all 147 international, 155 domestic and 16 professional profiles. J15 pages already use the shared layout and omit jersey artwork. Rankings, scouting grades and fantasy ownership were preserved; August and October editions remain unchanged.
- Reviewed the arrival watch, future draft, AFL/DSL archives, source model boundaries, route modules and deployment allowlist. Seasonal archives were not relabeled as fresh scouting. No complete new ranking-source edition was verified for import.

## Validation and limits

The production baseline has 45 existing full-suite failures, including historical rank/count assertions and rendering expectations superseded by later releases. This audit records that baseline rather than claiming a clean suite. Current-contract, profile-render, international expansion and winter-feed checks are validated separately; build and live deployment checks are recorded in the completion update.

This is a website/data audit, not an independent medical or scouting reassessment of every player. No league ownership changes were inferred from MLB affiliations. The separate draft simulator was not edited.

The user’s screenshot identified Aram Leighton’s linked post as Lan-Hong Su. His scouting review is separate from these verified status updates.

## Evidence

- Official identity and transaction URLs are saved with each updated player.
- [Oda signing press conference](https://www.nikkansports.com/baseball/news/202612220001541.html)
- [Samsung official renewal announcement](https://www.samsunglions.com/m/intro/intro02.asp?act=mview&idx=1017390)
- [Stewart renewal-plan reporting](https://www.nikkansports.com/baseball/news/202612180001326.html?mode=all)
- [Signing-window reporting](https://www.cbssports.com/mlb/news/mlb-lockout-what-can-still-happen/)
- `reports/site-audit-2026-12-30.json`
- `reports/winter-corrections-2026-12-30.json`

## Prepared update validation

33 focused checks and 14 Python normalization tests passed. Static build passed. The full suite has 44 remaining failures, all present in the production baseline; no new failing test names were introduced. Publication was explicitly authorized by the user on December 30.
