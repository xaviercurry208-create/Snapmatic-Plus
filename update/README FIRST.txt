SNAPMATIC+ 1.1   /   MOBILE UPDATE
For Windows and the existing Snapmatic+ 1.0 installation

This download updates the Snapmatic+ app on your in-game phone. The
portrait feed uses the card layout from Fieldbook, with labeled tabs,
a post counter, visible reactions, and new profile and earnings cards.

REQUIREMENTS

Use this update only if you already have Snapmatic+ 1.0.
New players only need the full Snapmatic-Plus-1.1.zip from this page.
https://github.com/xaviercurry208-create/Snapmatic-Plus/releases/tag/v1.1

The existing VODKA, VISE and Phone Kit setup stays in place.
Fieldbook, Homestead and Autograph Aviation are optional.

INSTALL THE UPDATE

1. Keep version 1.0 installed. Finish any live stream, close the phone,
   save, and fully exit VODKA and the Snapmatic Importer.
2. Extract this entire ZIP to its own folder outside the game.
3. Run Install.cmd if VODKA is in %USERPROFILE%\Downloads\vodka-win64.
   For another location, drag your folder containing vise_core.dll
   onto Install.cmd. Check for the success message.
4. Start the game and open Snapmatic+ on your phone. The gradient
   camera icon and numbered post counter appear at the top of the feed.

CONTROLS

Use Up and Down to browse posts. Use Left and Right to choose a tab.
Press A or Enter to open, B or Backspace to go back. On the feed,
X likes a post and Y opens its discussion. Your usual buttons still
work for posting, profiles, sponsorships and withdrawals.

YOUR FILES

The only app files replaced are app.js, index.html and style.css in
scripts\phone_kit\apps\snapplus. The installer backs up changed versions
under Snapmatic-Plus\backup-1.1-mobile in your VODKA folder. Keep that
folder and the update receipt for rollback. If you edited these three
files, your edits will be inactive while this update is installed.

Profiles, posts, earnings, photos, Followers.txt, sales history and
other apps are left in place. The update contains no personal saves,
gallery media, plugins, Phone Kit runtime or laptop mod.

REMOVE THE UPDATE

Close VODKA and the importer. Run Uninstall.cmd in this extracted
update folder, or drag the same VODKA folder onto it. This restores
the previous interface. Later manual edits are kept and flagged.
To remove Snapmatic+ entirely, undo this update before running the
original 1.0 uninstaller.

MANUAL OPTION

With the game closed, first back up all three files listed above.
Copy only the three files under scripts\phone_kit\apps\snapplus from
this update to the matching folder in your existing installation.
Restore your three backups manually to undo a manual install.

