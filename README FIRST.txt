SNAPMATIC+  1.1    |    Windows x64    |    Story mode

Post your in-game photos, go live, build a following and withdraw
creator earnings to your character's BuckMe account.

BEFORE YOU INSTALL

Already have Snapmatic+ 1.0? Keep it installed. Use the smaller
Snapmatic-Plus-1.1-Mobile-Update.zip instead and follow its instructions.

For a new installation, use Snapmatic-Plus-1.1.zip from the release page.
https://github.com/xaviercurry208-create/Snapmatic-Plus/releases/tag/v1.1
The separate GitHub source archives leave out the model, photos and binaries.

You need a working GTA VI Port Project installation, VODKA, VISE with
its Luau plugin and standard libraries, and Microsoft Edge WebView2.
The packaging baseline is game build 1.0.2.1 with VISE 1.1.0.
https://github.com/letilav0/VISE

Phone Kit 0.3.0 and the modified Snapmatic+ runtime are included.
Setup backs up differing files at the paths used by this release.
If you use custom Phone Kit patches, back up those files separately.
They will be inactive while the included files are in use.
Homestead 2 is optional for new property sale notifications.
Autograph Aviation and other phone apps are optional.

INSTALL

1. Finish any live session, put away your phone, save and close the game.
   Close the screenshot importer too.
2. Extract the whole ZIP to a new folder outside the game. Keep it for
   removal. Running setup from inside the ZIP will not work.
3. If VODKA is in %USERPROFILE%\Downloads\vodka-win64, double-click
   Install.cmd. Otherwise find your folder containing vise_core.dll
   and drag that folder onto Install.cmd. Read the result.
4. Start story mode. Save a photo with the phone camera. Open the round
   Snapmatic+ icon, choose New post and select a picture. Add a
   caption or tag a brand, then choose Share.

Left and Right switch tabs. Up and Down scroll. A or Enter selects.
B or Backspace goes back. Type in a highlighted text field on your PC
or choose the keyboard icon. See GUIDE.md for go-live controls,
profile editing, sponsorships, awards and manual withdrawals.

YOUR FILES

Keep the Snapmatic-Plus folder in your VODKA folder. It contains the
installation record, backups of changed files and the optional
Snapmatic Importer.exe for importing NPC screenshots.
Edit scripts\phone_kit\apps\snapplus\Followers.txt in Notepad to change
follower counts. Both characters default to keep.

Your profiles use WebView storage with a secondary backup when space
allows in scripts\.data\phone_kit_runtime.json. Keep your game saves,
that file and your app's gallery, snapshots and sales folders together
when making backups. The installer does not reset those records.

UNINSTALL

1. Close the game and the optional screenshot importer.
2. Open the original extracted release folder. Run Uninstall.cmd or
   drag the same VODKA folder onto it. Read the result before closing.
3. Setup removes its own unchanged files, restores earlier backed-up
   versions and keeps edited files and personal data. If another phone
   app needs Phone Kit, its shared files stay in place. An earlier
   Snapmatic+ installation may become active again if it was restored.
   Uninstalling does not reverse in-game transfers.

TROUBLESHOOTING

Missing icon? Check VISE and its Luau libraries, make sure a custom
phone slot is free, then restart the game. Check vise.log for
[phone-kit] and [Snapmatic+]. Do not install another Phone Kit runtime
over this one. Use the separate Snapmatic+ tile to open this mod.

Empty camera roll? Save the picture on the phone first, wait a few
seconds, then reopen the app as the character who took it. The gallery
plugin reads the default VODKA save location under %APPDATA%.
Custom save locations may require additional configuration.

Missing or changed file? Get a fresh copy of the full release ZIP.
If Windows prevents setup from running, check the download source,
review the included scripts and follow the manual steps in GUIDE.md.
No administrator account is required for a user-writable VODKA folder.

