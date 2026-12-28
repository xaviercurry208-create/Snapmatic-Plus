Snapmatic+ 1.1.1    /    VODKA startup repair for Windows x64

Use this if Snapmatic+ 1.0 or 1.1 is already installed, including the mobile
update. The original plugins used CPU instructions that can trigger
0xC000001D on launch. This repair replaces only the two Snapmatic+ plugins
with standard x64 builds. Your photos, profiles, phone apps and game saves
stay in place. For a new installation use the full 1.1.1 ZIP instead.

1. Close the game and Snapmatic Importer. Extract the entire ZIP into a
   separate folder outside the game folder.
2. Run Repair.cmd. It defaults to the vodka-win64 folder in Downloads.
   For another location drag the folder containing vodka.exe onto Repair.cmd.
3. Start VODKA. If needed, check vise.log for the two Snapmatic+ startup
   messages ending with (x64 1.0.1), the new component version.

If Windows blocks the script, verify the download source. You can instead
back up the two original files outside the game folder and manually copy
plugins\snapplus-gallery.asi and plugins\snapplus-homesales.asi from this
ZIP into the runner's plugins folder. Do not leave extra ASI copies there.

Keep the extracted folder and the Snapmatic-Plus folder in the runner.
Repair.cmd verifies the files and backs up known older versions. It stops
on unrecognized plugin builds. A second run is safe.

To uninstall Snapmatic+ later, close the game. Run Restore.cmd from this
folder first, then the original uninstallers in reverse order. Restore.cmd
brings back the old versions, which can cause the launch error again.
For a manual repair, restore your own backup before uninstalling.

If the error continues, note the exact module name, error code and CPU
model. Include the relevant lines from the launcher log when reporting
the issue. Remove usernames and personal paths before sharing.
