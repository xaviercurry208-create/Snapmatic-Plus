# Snapmatic+ changelog

## Changes in 1.1.1

- Fixed a VODKA startup crash on processors without AVX-512. The [reported error](https://github.com/xaviercurry208-create/Snapmatic-Plus/issues/1) was `0xC000001D` in `snapplus-homesales.asi`.
- Rebuilt both the Homestead sale reader and the camera roll plugin for standard Windows x64 processors. The home sale reader loads at startup even when Homestead is absent.
- Added a repair for existing installations. It verifies the plugins, backs up recognized older versions and can restore a missing plugin. It stops before replacing a custom build.
- Included both corrected plugins in the full installer. The phone interface, profiles, posts, follower settings and other Phone Kit apps stay unchanged when you apply the repair.

[Version 1.1.1 downloads and installation](https://github.com/xaviercurry208-create/Snapmatic-Plus/releases/tag/v1.1.1)

## Earlier releases

- [1.1 · Mobile redesign](https://github.com/xaviercurry208-create/Snapmatic-Plus/releases/tag/v1.1)
- [1.0 · Initial release](https://github.com/xaviercurry208-create/Snapmatic-Plus/releases/tag/v1.0)
