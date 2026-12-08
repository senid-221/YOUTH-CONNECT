# Phase 11 — Smart Opportunity Matching

## Delivered

- Authenticated youth-only endpoint: `GET /api/v1/recommendations/me`.
- Ranks open, published, not-yet-applied opportunities by profile fit.
- Current scoring weights: skills 60%, education 15%, location 20%, preferred language 5%. Weights are normalized to the criteria present in the user's profile.
- Returns a match percentage and matched profile criteria for each opportunity.
- Dashboard shows the six highest-ranked recommendations with a match meter and an Apply action.
- Added an unauthenticated-access test for the recommendations endpoint.

## Database

No new migration is required. Matching reads profile fields introduced by `006_profiles.sql`, plus existing opportunities and applications tables. Ensure migrations 001–006 have been applied in Neon.

## Scoring limitations

Matching currently uses simple keyword overlap, not AI or semantic embeddings. Location matching checks whether the opportunity's free-text location contains one of the user's saved location values. Recommendations are ranking assistance, not a guarantee of eligibility or selection.

## Verification

Run `npm --prefix server test` and `npm run build`, then verify the recommendations endpoint with a real youth account and populated Neon data. Check the GitHub Actions run for the final commit. No live Neon query or production browser test is claimed by this implementation.
