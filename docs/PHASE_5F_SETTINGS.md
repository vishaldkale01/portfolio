# Phase 5F — Settings
- Grouped public profile, contact, links and visibility; one sparse PUT to /settings per explicit Save.
- Existing Saved/Published/Revision status comes from the shell. Theme is browser-local.
- Account security uses existing protected endpoints for email, password and login preference, with confirmation. Password changes revoke sessions.
- Public visibility never removes authenticated workspace navigation.
- Navigation via shell links, commands and logout prompts before discarding; browser unload is guarded. SPA history Back/Forward is not covered by this phase.
- No new runtime dependency or API client contract change. Learning is untouched.
