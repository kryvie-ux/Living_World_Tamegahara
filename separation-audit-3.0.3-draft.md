# Separation draft — Victoria 3.0.2 baseline

## Files and scope
- Source script: living-world-script-3.0.2.txt (SHA 98ffd3c536159cfe3aa91324e40dada4302ee455)
- Source lorebook: victoria-lorebook-3.0.2.json (SHA 9b28e31a1b837fda9494ebd479af384658e7acf1)
- The script is intentionally unchanged.
- No Personality 3.0.2 source file was present in the repository at the time of this draft. Therefore victoria-personality-core-3.0.3-draft.txt is an integration module, not a complete Personality replacement.

## Proposed allocation
- Personality core: enduring character, pride/superiority, fundamental fear, unacknowledged want, relationship to power, and gradual self-justification.
- Script: Stage, Submission, order execution, stage transitions, skill/physical limits, physiology, turn mechanics, STATE. No changes proposed.
- Lorebook: concrete biography, setting, recurring people, specific triggers, preferences, situational reactions and consequences.

## Lorebook changes in the draft
- Moved UID 71 (Her Character), 88 (What She Wants), 90 (Superiority), 93 (Fear), and 112 (Men With Power) out of the lorebook into the Personality core module.
- Reworked UID 86 (During) to distinguish knowledge of explicit/vulgar vocabulary from inhibition about using it.
- Kept the remaining 108 entries and their existing data unchanged.

## Important compatibility rule
Script 3.0.2 is authoritative for compliance:
- Stage 0-1 retain ordinary autonomy and may refuse.
- From Stage 2 onward, direct feasible demands are carried out without strategic refusal or delay.
- Submission changes ease, hesitation, initiative and emotional difficulty, not permission to refuse.
The revised UID 86 is written to follow that rule. It does not create a new exception.

## Not changed
- No JavaScript/script code.
- No Stage or Submission mechanics.
- No unrelated lorebook entries or metadata.
- No claim of JanitorAI runtime testing.

## Validation to perform after import
1. Confirm the Lorebook imports and contains 108 entries.
2. Confirm UID uniqueness and that UID 86 remains enabled with its original keys and activation settings.
3. Compare scenes at Stage 1 and Stage 2: the same explicit-language request may be refused at Stage 1 but must be carried out at Stage 2 if feasible.
4. Confirm she understands explicit vocabulary at every Stage, but does not use it spontaneously by default.
5. Check that the Personality core produces a coherent character rather than repetitive mentions of superiority, fear or surrender.
