# Working with the source

The numbered release ZIP contains the full installable build. This repository keeps the app code, assets needed to identify the app, script runtime, native source, SDK scripts, notices, and installer. The prebuilt plugins, phone host, importer, WebAssembly, model weights and campaign photography are in the release ZIP.

Use the numbered Snapmatic-Plus-1.1.1.zip release archive for the complete distribution. Each entry in `Files.json` is relative to the extracted release folder. Setup checks the SHA-256 of each payload file before it writes anything.

## Assemble the mobile update

The [v1.1 mobile update](https://github.com/xaviercurry208-create/Snapmatic-Plus/releases/download/v1.1/Snapmatic-Plus-1.1-Mobile-Update.zip) uses the existing Phone Kit, plugins and media from v1.0. To assemble it from source, check out the v1.1 tag and preserve the original line endings.

1. Create an empty folder named `Snapmatic-Plus-1.1-Mobile-Update` outside the checkout. Copy the five files in [update](../update) directly into its root.
2. Copy `app.js`, `index.html` and `style.css` into `scripts/phone_kit/apps/snapplus` inside that folder. Use the same three app files as the full release.
3. Compare the SHA-256 of each copied file against [the update manifest](../update/Files.json). ZIP the folder with its name as the top-level directory. The updater uses a separate installation record and backup folder so it can restore v1.0.

## Edit the code

- `scripts/phone_kit/apps/snapplus/` contains the HTML, CSS, JavaScript and local account definitions. The sponsorship checker runs in `product/check.js`.
- `scripts/phone_kit_runtime.luau` handles phone input, local data, camera sessions and in-game payment requests.
- `src/gallery.c` reads completed in-game camera photos. `src/HomeSales/sales.c` reads optional Homestead purchase records. Both use the supplied VISE header.
- `src/Importer.cs` is the standalone screenshot importer. Its executable belongs in the runner's `Snapmatic-Plus` subfolder so it can find the installed app.

## Build the optional native components

Run [Build-Plugins.ps1](../Build-Plugins.ps1) at the root with Zig 0.13.0. It supplies the explicit Windows x64 target and baseline CPU to both builds. Do not omit these flags. The earlier native build emitted AVX-512 instructions on the build machine, including an instruction at the exact offset in [issue 1](https://github.com/xaviercurry208-create/Snapmatic-Plus/issues/1).

    .\Build-Plugins.ps1 -Zig zig

Both ASIs appear under dist\plugins. For the full package, use the clean 1.1 payload and replace only the two snapplus-*.asi files. Copy the release metadata and installers from this checkout. For the repair package, place the files from repair at the ZIP folder root and add only the two ASIs under plugins. Keep the previous-version allowlist in repair/Setup.ps1.

After a rebuild, verify the binary hashes against Files.json and repair/Files.json. If they change, regenerate both lists and their corresponding Setup.ps1 list hashes from the reviewed binaries. Confirm the new build contains no AVX, AVX-512 or BMI2 instructions and test installation, shutdown and rollback in isolated folders.

The screenshot importer is unchanged. To rebuild it, run the following command in PowerShell from the repo root.
```powershell
$csc = "$env:SystemRoot\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
& $csc /target:winexe /optimize+ /reference:System.Web.Extensions.dll /reference:System.Windows.Forms.dll /reference:System.Drawing.dll "/out:Snapmatic Importer.exe" src\Importer.cs
```

For a development build, start with an extracted copy of the release and replace the corresponding files there. Place the ASI files in `plugins`. Follow the manual installation steps in [the guide](../GUIDE.md) for changed builds. The installer accepts only the exact release hashes. Keep development saves separate from your regular profiles.

