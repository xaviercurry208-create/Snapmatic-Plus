# Working with the source

The numbered release ZIP contains the full installable build. This repository keeps the app code, assets needed to identify the app, script runtime, native source, SDK scripts, notices, and installer. The prebuilt plugins, phone host, importer, WebAssembly, model weights and campaign photography are in the release ZIP.

For an exact copy of the distribution, download [the full ZIP](https://github.com/xaviercurry208-create/Snapmatic-Plus/releases/download/v1.1/Snapmatic-Plus-1.1.zip). Each entry in `Files.json` is relative to the extracted release folder. Setup checks the SHA-256 of each payload file before it writes anything.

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

Run these commands in PowerShell at the repository root on Windows x64. The C plugins use Zig 0.13 as a C compiler. The importer uses the .NET Framework C# compiler.

```powershell
zig cc -std=c11 -O2 -shared -s src/gallery.c -o snapplus-gallery.dll
zig cc -std=c11 -O2 -shared -s src/HomeSales/sales.c -o snapplus-homesales.dll
Copy-Item -LiteralPath snapplus-gallery.dll -Destination snapplus-gallery.asi
Copy-Item -LiteralPath snapplus-homesales.dll -Destination snapplus-homesales.asi
$csc = "$env:SystemRoot\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
& $csc /target:winexe /optimize+ /reference:System.Web.Extensions.dll /reference:System.Windows.Forms.dll /reference:System.Drawing.dll "/out:Snapmatic Importer.exe" src\Importer.cs
```

For a development build, start with an extracted copy of the release and replace the corresponding files there. Place the ASI files in `plugins`. Follow the manual installation steps in [the guide](../GUIDE.md) for changed builds. The installer accepts only the exact release hashes. Keep development saves separate from your regular profiles.

