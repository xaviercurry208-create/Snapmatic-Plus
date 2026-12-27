# Snapmatic+

Build a following in GTA VI Port Project story mode. Post photos from the in-game camera, go live, land sponsorships and withdraw your earnings to BuckMe.

**[Download Snapmatic+ v1.0 for Windows](https://github.com/xaviercurry208-create/Snapmatic-Plus/releases/download/v1.0/Snapmatic-Plus-1.0.zip)** · [Install and uninstall](README%20FIRST.txt) · [Player guide](GUIDE.md)

<p>
  <img src="docs/feed.png" alt="An Ice Gem photo post in the Snapmatic+ feed" width="31%">
  <img src="docs/aviation.png" alt="Autograph Aviation profile and follow button" width="31%">
  <img src="docs/earnings.png" alt="Example creator earnings and BuckMe withdrawal screen" width="31%">
</p>

## Start posting

1. Use Windows x64, VODKA, [VISE](https://github.com/letilav0/VISE) with Luau and the standard script libraries, and Microsoft Edge WebView2. The ZIP includes the required Phone Kit files.
2. Save and close the game. Extract **Snapmatic-Plus-1.0.zip** outside your game folder. Choose this release asset instead of GitHub’s source archives, which omit the large media files, model and compiled plugins.
3. Run `Install.cmd` for `%USERPROFILE%\Downloads\vodka-win64`. For any other location, drag the folder containing `vise_core.dll` onto `Install.cmd`.
4. Launch story mode and save a photo with the in-game camera. Open the round **Snapmatic+** tile, choose **+**, pick your photo and select **Share**.

## Grow your account

- Customize separate Jason and Lucia profiles, follow creators and see your mentions under **Tagged**.
- Reach **10,000 followers** to get verified. Track 30-day views and review brand offers in **Activity**.
- Go live with the in-game camera. Viewers can comment, send gifts and join as verified guests.
- Collect ad fees, gifts and view earnings. Choose when and how much to withdraw under **Profile → Earnings**.
- Compete for Influencer of the Year at The Vine Awards or earn a DAZED cover by reaching the Creator 10.

All activity is simulated on your PC. Live sessions stay in the game. The original Snapmatic tile stays separate. The Autograph Aviation page works on its own. With Homestead 2 installed, new house purchases can also appear as tagged SOLD posts.

## Uninstall

Close the game and run `Uninstall.cmd` from the same extracted folder. Use the same drag-and-drop method for custom locations. Keep the **Snapmatic-Plus** folder inside the runner until removal completes. It holds the installation record and any previous files needed for restoration. Personal photos, profiles, modified settings and saves stay in place.

## Source and credits

[Phone app](scripts/phone_kit/apps/snapplus) · [Phone runtime](scripts/phone_kit_runtime.luau) · [Native plugins and importer](src) · [Setup](Setup.ps1) · [Build notes](docs/BUILD.md) · [Credits](CREDITS.md)

This unofficial single-player mod uses fictional interactions and simulated accounts. It has no affiliation with the people, companies, artists or games shown.

