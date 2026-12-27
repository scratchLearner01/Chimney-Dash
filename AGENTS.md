# Project guidance

- Use Phaser 3 and JavaScript (ES modules).
- Prefer Phaser's built-in systems and avoid unnecessary dependencies.
- Work on one task at a time.
- Ask the user before making major gameplay or visual decisions.
- Request exact specifications for missing visual assets.
- Never implement multiple major features in one task.
- Stop after each task and report the results.
- Preserve existing functionality and user changes.


Keep gameplay logic independent from visual presentation.

All temporary graphics must be easy to replace with final artwork.

Use reusable entities, sprites, animations and centralised asset loading.

Do not hardcode gameplay behaviour into artwork or visual dimensions.

When final assets are supplied, replace placeholders without rewriting unrelated gameplay systems.

Maintain consistent scaling, positioning and collision behaviour after asset replacement.