# Snapmatic+

Build a following in GTA VI Port Project story mode. Post photos from the in-game camera, go live, land sponsorships and withdraw your earnings to BuckMe.

## [Snapmatic+ 1.1.1 for Windows x64](https://github.com/xaviercurry208-create/Snapmatic-Plus/releases/tag/v1.1.1)

This release fixes a VODKA launch crash on processors without AVX-512. The gallery and optional Homestead readers now use a standard x64 build. The app, phone runtime, photos and profile format are unchanged.

| Your setup | Use this ZIP |
| --- | --- |
| You have 1.0, 1.1 or the 1.1 mobile update | **[Startup fix](https://github.com/xaviercurry208-create/Snapmatic-Plus/releases/download/v1.1.1/Snapmatic-Plus-1.1.1-Startup-Fix.zip)** · [Repair and restore](repair/README%20FIRST.txt) |
| You are installing for the first time | **[Full installer](https://github.com/xaviercurry208-create/Snapmatic-Plus/releases/download/v1.1.1/Snapmatic-Plus-1.1.1.zip)** · [Install and uninstall](README%20FIRST.txt) |

For an existing installation, close the game and importer, extract the startup fix outside VODKA and run **Repair.cmd**. For a custom installation, drag the folder containing vodka.exe onto Repair.cmd. Use **Restore.cmd** only before removing the older version. Restoring the original plugins can bring back the crash.

The 1.1 mobile update changes the phone interface only. Players on 1.0 can still install the [optional mobile update](https://github.com/xaviercurry208-create/Snapmatic-Plus/releases/download/v1.1/Snapmatic-Plus-1.1-Mobile-Update.zip) separately.

<p>
  <img src="docs/feed.png" alt="An Ice Gem photo post in the Snapmatic+ feed" width="31%">
  <img src="docs/aviation.png" alt="Autograph Aviation profile and follow button" width="31%">
  <img src="docs/earnings.png" alt="Example creator earnings and BuckMe withdrawal screen" width="31%">
</p>

## Start posting

1. Use Windows x64, VODKA, [VISE](https://github.com/letilav0/VISE) with Luau and the standard script libraries, and Microsoft Edge WebView2. The full ZIP includes the required Phone Kit files.
2. Save and close the game and Snapmatic Importer. Extract your chosen ZIP outside the game folder. Keep the extracted folder for removal. GitHub’s automatic source archives omit the model, photos and compiled plugins.
3. For a fresh installation, run `Install.cmd` for `%USERPROFILE%\Downloads\vodka-win64`. For any other location, drag the folder containing `vise_core.dll` onto `Install.cmd`.
4. Launch story mode and save a photo with the in-game camera. Open the round **Snapmatic+** tile, choose **New post**, pick your photo and select **Share**.

See the [player guide](GUIDE.md) for controller shortcuts, profile editing and live sessions.

## Grow your account

- Customize separate Jason and Lucia profiles, follow creators and see your mentions under **Tagged**.
- Reach **10,000 followers** to get verified. Track 30-day views and review brand offers in **Activity**.
- Go live with the in-game camera. Viewers can comment, send gifts and join as verified guests.
- Collect ad fees, gifts and view earnings. Choose when and how much to withdraw under **Profile → Earnings**.
- Compete for Influencer of the Year at The Vine Awards or earn a DAZED cover by reaching the Creator 10.

All activity is simulated on your PC. Live sessions stay in the game. The original Snapmatic tile stays separate. The Autograph Aviation page works on its own. With Homestead 2 installed, new house purchases can also appear as tagged SOLD posts.

## Uninstall

Close the game and the importer. If you used the startup repair, run its **Restore.cmd** first. Run `Uninstall.cmd` from the same extracted folder. Use the same drag-and-drop method for custom locations. For an upgraded installation, this restores the earlier interface. To remove the base mod too, run the original v1.0 uninstaller afterward.

Keep the **Snapmatic-Plus** folder inside the runner until removal completes. It holds the installation record and any previous files needed for restoration. Personal photos, profiles, modified settings and saves stay in place.

## Source and credits

[Changelog](CHANGELOG.md) · [Startup repair](repair/Setup.ps1) · [Phone app](scripts/phone_kit/apps/snapplus) · [Phone runtime](scripts/phone_kit_runtime.luau) · [Native plugins and importer](src) · [Full setup](Setup.ps1) · [Mobile updater](update/Setup.ps1) · [Build notes](docs/BUILD.md) · [Credits](CREDITS.md)

This unofficial single-player mod uses fictional interactions and simulated accounts. It has no affiliation with the people, companies, artists or games shown.
