# Changelog

All notable changes to TrickWork are documented here.

## 1.8.6 - 2026-12-14

TrickWork 1.8.6 gives every empty panel a picture in GlimStone's house style.

### 🎨 Design

- The drop zone shows a framed photo with a yellow plus instead of the small line icon.
- While Crop, Preview, Queue and History are empty, each shows a picture of what is missing: the photo between two crop corners, the photo built from character cells like the ASCII output, a stack of empty frames, and a sheet with a clock.
- The pictures paint themselves in, and their yellow accent keeps floating gently. They follow the Animations setting and stand still when animations are off or the system asks for reduced motion.
- The empty preview says only "No image yet." in all 26 languages.
- The README and the manual show the new drop zone in their pictures.

### ⚡ Improved

- The container builds on fresh Node.js 24 and Go 1.27 base images, and the desktop app uses golang.org/x/sys 0.51.0.

## 1.8.5 - 2026-12-11

TrickWork 1.8.5 fixes a crash of the AppImage on newer Linux systems and follows GlimStone 5.1.2. Its installer and uninstaller come from PommelPorter 1.3.2.

### 🎨 Design

- Settings picks the language from GlimStone's language field, which names each language in its own words beside a drawn flag. The flags no longer need the Noto emoji font.
- The accent row takes GlimStone's presets and one colour of your own. A preset you had recoloured shows up as your own colour.
- A ground tone tints the background in a colour of your choice, or in the accent's. The Look card sets how strongly it shows: neutral, soft or strong.
- The pictures in the README and the manual show the new look.

### ⚡ Improved

- The installer follows PommelPorter 1.3.2.

### 🐛 Fixed

- The AppImage no longer crashes on Debian 13 and other newer systems when the file dialog opens. It loads icons through the image loaders it carries instead of the system's, which need a newer librsvg than the AppImage has. Thanks to @danpeig for the report and the full log in #167.

## 1.8.4 - 2026-12-05

TrickWork 1.8.4 changes only how the Flatpak is built. The app itself is the same as in 1.8.3.

### 🐛 Fixed

- The Flatpak build installs its own copy of the GNOME SDK, so an SDK update on Flathub can't stop a release from shipping its Flatpak.

## 1.8.3 - 2026-12-05

TrickWork takes Lightning donations and follows GlimStone 5.0.5. Its installer and uninstaller come from PommelPorter 1.3.0.

### ✨ Added

- The crypto window offers Lightning under Bitcoin. A Lightning wallet sends to junkerderprovinz@cake.cash and fetches the invoice by itself. Thanks to @yasuoiwakura for the idea in junkerderprovinz/knightloader#359.

### 🎨 Design

- The look follows GlimStone 5.0.5. A quiet button stands off its row under the pointer, and a disabled button stays grey under the pointer and in a Windows contrast theme.
- Each coin in the crypto window is a tile with its logo and lights up in the coin's own colour under the pointer. The networks are buttons, too.
- The pictures in the README and the manual show the new look.

### ⚡ Improved

- The installer follows PommelPorter 1.3.0 with GlimStone's stone look, and a folder with spaces after /D= installs where it should.

## 1.8.2 - 2026-12-01

TrickWork follows GlimStone 5.0.3, with stone surfaces, IBM Plex Sans and three new settings on the Look tab. Its installer and uninstaller come from PommelPorter 1.2.8.

### ✨ Added

- The Look tab has three new settings. Lighting gives cards and buttons a light top edge or a glow, Icons draws every symbol filled or as lines, and Layout lets the cards lie flat on the page. TrickWork keeps all three when you open it again, and five more taps on Glow find a hidden fourth level.

### 🎨 Design

- The look follows GlimStone 5.0.3. The ground and the cards are stone that takes a faint share of your accent colour, cards, fields and menus have no frame, and the text is set in IBM Plex Sans.
- The image the preview shows is filled with your accent colour in the queue, and the chosen language is filled with it in the language list.
- The language list and the toasts float on a surface of their own, and Copied wears a soft green instead of a solid one.
- A wrong angle in the Rotate field turns the field red.
- With more contrast set in the system, TrickWork's own fields and the zoom buttons get an edge, like every GlimStone control.

### ⚡ Improved

- The README shows how to run TrickWork on Proxmox VE, Synology, QNAP and UGREEN, and links the TrueNAS app.

### 🐛 Fixed

- The hidden levels can be found again. Five more taps on Square, Wild or Glow find Leaf, Storm or Stone. Until now the last tap switched straight back.
- With Animations off, a button stays still under the press.

## 1.8.1 - 2026-11-24

TrickWork follows GlimStone 4.9.1, and its installer and uninstaller come from PommelPorter 1.2.7.

### 🎨 Design

- The look follows GlimStone 4.9.1.
- The README's banner, pictures and titles use the house typeface.

### 🐛 Fixed

- A silent uninstall ends a copy of TrickWork it can't reach. When a deployment tool uninstalled as the system account, or someone ran the uninstaller over SSH, the app kept running with its files open. The uninstaller from PommelPorter 1.2.7 ends it, and a copy in its own session is still asked to quit first.

## 1.8.0 - 2026-11-19

TrickWork comes as an AppImage for Linux, its whole window is built from GlimStone's Svelte components, and Help on the Info tab leads to GitHub and Discord.

### ✨ Added

- TrickWork comes as an AppImage for Linux, for x64 and ARM64. The one file carries GTK and WebKitGTK, starts on Ubuntu 22.04 and newer, and updates itself like the bare binary by replacing the file you started. The README, the docs and the App card in the container offer the download.

### 🎨 Design

- The look follows GlimStone 4.6.0. A button, a row or a tab under the pointer lights up in the same soft shade of your accent colour, and a button that shows only a symbol lights the symbol itself. Accent text in the light theme is a little deeper, so it reads clearly on every ground, and the ring that shows where the keyboard is stands out on every background.
- Every part of the window, from the tabs and cards to the donation windows and the Release notes window, comes from GlimStone's Svelte components, the same ones the sibling apps use.
- The Look tab has two cards, Look and Colours. Every setting names itself at the start of its row and keeps its control at the end, the accent swatches and the rainbow palette included, and Theme and the OLED switch come right after the language.
- The choice strips in Settings are as tall as a button, as in the other apps, and the GlimStone row under Version stands on one line.
- The docs have a new look, and the README puts the Documentation button right under the intro. Its download buttons offer every desktop download and name their architecture under the name, with the AppImage right after Linux and the Flatpak last, the same order as on the App card.
- The macOS button on the App card says Apple and Intel under its name and offers the zip beside it, as in the sibling apps.

### ⚡ Improved

- The Help card on the Info tab offers GitHub and TrickWork's Discord server in place of the mail button.
- The GlimStone version on the Info tab opens GlimStone's newest release, so the number always leads to notes that exist.
- Every release is checked to carry the files the desktop app updates itself from, the AppImage included.

### 🐛 Fixed

- A silent install into a folder with spaces lands where you sent it. Deployment tools pass the folder after `/D=` without quotes, and `/D=C:\Program Files\TrickWork` installed into `C:\Program`. The installer follows PommelPorter 1.2.3, which reads the whole path.
- Some grey buttons, such as the zoom buttons, stayed grey under the pointer while the rest lit up. They take the accent shade like every other button.
- The Release notes window in the container shows the notes. The image left them out, so the window said "This build has no release notes".

### 🌐 Translations

- The Help sentence uses GlimStone's words in all 26 languages, and the Colours card and the macOS button's second line read in each of them.

## 1.7.0 - 2026-11-12

### ✨ Added

- TrickWork comes as a Flatpak for Linux too, for x64 and ARM64. It brings its own WebKitGTK and opens and saves files through your desktop's own dialogs, so it sees only the folders you pick there. Flatpak looks after its updates, so **Update automatically** stays off there and says why, and Check for updates points you to your software centre. The README, the docs and the App card in the container all offer the download.
- An OLED switch under Theme puts the dark theme on true black for OLED and AMOLED screens. It belongs to the screen you use, so it stays on this device. With Light chosen it can't be flipped and says why.
- The first swatch under Accent can take your system's colour: the accent of Windows, macOS or Linux in the desktop app, and in Firefox or Safari the colour your system gives the browser. A wand marks it, and TrickWork follows when you change the colour in your system's settings.

### 🎨 Design

- TrickWork has a new logo, a shield with a hash sign. You'll find it in the README, in the header, as the favicon and as the app icon on Windows, macOS, Linux and in the Flatpak.
- The look follows GlimStone 4.3.6.
- The screenshots show Hartmann von Aue on horseback from the Codex Manesse and a heraldic lion turned into ASCII art.
- A row of choices stays on one line at every width. Where its words don't fit, as on a phone, it shows its symbols alone and names each one in its bubble. The Settings tabs and the Labels choices do this on a narrow screen.
- While you drag a card, the other cards tremble and the one in your hand holds still under the pointer.
- Check for updates wears two circling arrows.
- The ARM, Portable and Flatpak ARM parts of the download buttons on the App card show one word and no second line.
- A grey button takes a touch of the accent when you point at it or reach it with the keyboard, and under rainbow every button lights up in a colour of its own.

### 🐛 Fixed

- Uninstalling the desktop app on Windows leaves nothing behind, and the installer window shows TrickWork's icon on Linux. The installer follows PommelPorter 1.1.5, and a release with an older PommelPorter stops before it builds.

## 1.6.0 - 2026-10-30

### ✨ Added

- On Windows and Linux the desktop app draws its own title bar in TrickWork's colours, with Minimise, Maximise and Close at its right end. You can drag it to move the window, double-click it to maximise, and pull the window's edges to resize it. macOS keeps its own title bar.
- The desktop app has a new installer for Windows, and one for Linux. On Windows it opens in TrickWork's own look and lets you pick the folder. On a drive where everyone may change the top folder, as on many second drives, the daily update then runs under your own account instead of the system account. On Linux it installs TrickWork for you alone, adds it to the application menu and offers to uninstall it from there.
- The installed desktop app starts in your system's language instead of English, until you pick another one in the app.
- The README has buttons for the ZimaOS and Umbrel app stores, and the docs show how to run TrickWork with Docker Compose on other hosts.

### 🎨 Design

- The look follows GlimStone 3.8.0.
- The logo, the name, TrickWork's claim and the Settings button sit in one slim bar above the Import and Crop cards, with Settings at the right end. On the Settings page the bar spans the window and Back takes Settings' place. On a narrow screen the claim and then the name make room.
- Every button shows GlimStone's symbol for what it does, so the Symbol choice under Settings > Look > Labels now reaches all of them. Check for updates under Settings > Info shows a cloud that changes with the answer. The buttons in the Export card and Export settings under Settings > General show an arrow pointing out, Import settings one pointing in. Undo, Redo, Reset, Copy, Close and Clear selection use the shared drawings.
- Each choice under Settings > Look > Labels has its own symbol. On a phone the four stand two by two, and a long one wraps instead of being cut off.
- Export settings and Import settings stand at the bottom right of their card under Settings > General.
- The card grip is two columns of dots. A card you grab by it shakes quickly while the others keep rocking gently. The speed follows Settings > Look > Animations, and nothing moves when it is set to Off or your system asks for less motion.

### ⚡ Improved

- The desktop app runs on the stable Wails v3.0.0, and the libraries and build tools are up to date.
- The compose file follows the `latest` tag instead of a fixed image digest, so `docker compose pull` brings new versions.

## 1.5.0 - 2026-10-15

### ✨ Added

- Settings has a fourth tab, Info, with a Version card, a Help card and the About card, in that order.
- The Version card lists TrickWork and GlimStone, and each number links to its release page. Release notes opens the notes of the running version in a window, with a link to the release page. Check for updates asks GitHub for the newest release and shows the answer on the button itself: green when TrickWork is current, orange when a newer version is out, red with a shake when GitHub cannot be reached.
- The Help card has a Manual button that opens the documentation, and a Bug report button that saves a file you can attach to an issue. The file holds the versions, the platform, the language and your settings, but no images and no file names.

### 🎨 Design

- The look follows GlimStone 3.5.1.
- The Look tab puts every choice in one row, with the name at the start and the control at the end. Shape, theme and animations show a symbol beside each option, and System has one too.
- In rainbow mode each selector gets one colour of its own instead of one per option, and text keeps the single accent colour.
- Text follows GlimStone's five sizes. Body text is 14px, down from 15px.
- Every size given in rem now counts the browser's 16px, as GlimStone measures them, so buttons, gaps and fields come out a little larger and the README buttons exactly 160px wide.
- Settings is wider: its column grows from 48rem to 64rem as far as the window leaves room beside the brand card and Back.
- Warnings are orange instead of yellow, so yellow only marks what you can press or have picked.
- Filled buttons hover by stepping their colour instead of turning see-through, and every button gives a little when pressed. The three give buttons and their windows stay as they were.
- The character set's preset list stands beside its name, like the font list.
- The settings tabs, Back, Settings, the card grip and the preset buttons use the symbols GlimStone shares across its apps.
- The About card keeps the sentence about the project and the three ways to give. The report buttons moved to the Help card, and the version line to the Version card.

### ⚡ Improved

- The desktop app runs on Wails v3.0.0-beta.28, and the build tools and libraries are up to date.

## 1.4.0 - 2026-09-27

### ✨ Added

- The Windows installer asks which shortcuts to create: an entry in the Start menu and one on the desktop, both ticked. The choice is kept, so a later installation over the old one, silent or not, starts from it and does not bring back a shortcut that was left out. Uninstalling removes both.
- The Windows installer puts TrickWork under Program Files for everyone on the computer, in C:\Program Files\TrickWork, and asks for an administrator once, while it installs. An older installation under Program Files\TrickWork\TrickWork is removed on the way, and so is a copy installed for one user under AppData\Local\Programs. Your settings stay where they are.
- The desktop app keeps itself up to date. It looks for a new release, downloads it in the background and checks it against the release's checksums before using it. The new version starts the next time you open TrickWork, and a note in the corner says so as soon as it is ready. The switch is Update automatically in the App tab of Settings, on from the start.
- On Windows a scheduled task called TrickWork Update does this for the installed app, once a day and five minutes after the computer starts, whether TrickWork is open or not. It runs as the system account, because nobody else may write to Program Files, and writes its log to %ProgramData%\TrickWork\update.log. The switch applies to everyone on the computer, and uninstalling removes the task. A portable copy and the apps for macOS and Linux update themselves while they run, a minute after they start and once a day after that.
- Every release carries a checksums.txt with the SHA-256 of each file, and a zip of the macOS app for the updater.
- TrickWork for Linux comes as an ARM64 build too, and the desktop app on it finds its updates like on every other platform.

### 🎨 Design

- The look follows GlimStone 2.15.0.
- The README has new screenshots of the container, the desktop app and Settings. Its download buttons are grouped with the server ones first, including a new button for Unraid's Community Applications, and How it compares has its own section.
- The README is shorter. It keeps the screenshots, the comparison and how to get started; the full feature list, the credits and the license moved to the Start here page of the documentation.
- In the desktop app, Update automatically sits in the General tab of Settings, between the presets and the About card.

### ⚡ Improved

- The desktop app runs on Wails v3. The downloads keep their names, so installed copies find their updates as before. On macOS and Linux the language, theme, look and card order you picked go back to their defaults once, because Wails v3 serves the window from a different address. Windows keeps them.

### 🐛 Fixed

- The Windows installer's entry in the list of installed apps and the program's file details show the release's version instead of 1.0.0.
- The German pages of the Windows installer show their umlauts. The installer script was read in the system's code page, so "Startmenü" and "Verknüpfung" came out garbled.
- An update that lands while a virus scanner still holds the new program waits a moment for it instead of giving up until the next day.
- The closed envelope on the About card's Email button sits in the middle of the button. It was drawn too low.

## 1.3.0 - 2026-09-26

Rotate takes any angle, Settings sorts itself into three tabs, the App and About cards offer their links as the README's buttons, and every animation answers the Animations setting.

### ✨ Added

- Rotate takes any angle. A field at the end of the row under the four steps accepts degrees, negative ones and tenths included, and the arrow keys turn by 1° or, with Shift, by 15°. The image grows to hold the whole turn, and the corners this adds stay blank, inverted or not.
- The rest of GlimStone's animations, each at every Animations level and still under the system's reduced motion: a file being converted pulses; a refused import, export or angle shakes its control, and a successful one lights up; changing the shape glides the corners; new queue rows and a tab's cards come in one after another; switching the rainbow on, off or to reactive wipes the colours across the page; the Copy checkmark draws itself; a new image fades into the preview; a settings tab slides in from its side; and every sidecard wiggles while one is being dragged.

### 🎨 Design

- The look follows GlimStone 2.13.0.
- Settings has three tabs: General with the presets and the About card, Look with the language, shape, theme, animations, labels and colours, and App.
- On the Settings page the logo card moves to the top left corner and the Back button to the top right one, with the tabs and cards in the middle of the screen.
- The App tab offers its downloads as buttons in the shape of the README's, with Windows on ARM and the portable build as segments of the Windows button. At rest a button shows its mark and name; under the pointer it lights up in its brand's colour, the name moves up to make room for the second line, and a sheen runs across it once.
- Settings is a little wider, so the Windows button and its segments, macOS and Linux fit in one row.
- The About card gives and reports with the same buttons as the App tab, one line each. Buy Me a Coffee's button wears its own cup and lettering, as in the README, and the Email button's envelope opens under the pointer.
- In the PayPal window the amounts keep the window's width, and your own amount stands at the end of the row under them.
- The General tab and the Settings button wear the glyphs every app of the family shares: sliders for General, Streamline's cog for Settings.
- Every selector spans the whole width of its card.
- The language list is as tall as a field, not a head taller.

### 🐛 Fixed

- Every animation answers every Animations setting. Storm and Subtle had borrowed Wild's numbers in a few places (hovering buttons, lifting a dragged card, opening a window, sliding in a label), and a handful of transitions ran at a fixed speed whatever the setting said.
- The App and About buttons' sheen follows the Animations setting, and their names stand still when the system asks for less motion.

## 1.2.0 - 2026-09-25

### ✨ Added

- An App card in Settings. In the browser it offers the desktop app for Windows (installer or portable), macOS and Linux; in the desktop app it offers Unraid's Community Applications, the Docker command and the source code.
- Settings for how much the interface moves (Off, Subtle, Wild) and for what the buttons show: their words, their symbol, both, or the symbol with the words sliding in under the pointer.
- An About card in Settings, in place of the version line: what TrickWork is, three ways to give (Buy Me a Coffee, PayPal once, monthly or yearly, and crypto), a way to report a problem on GitHub or by email, and the versions. Each way to give opens a window inside the app; in the desktop app on macOS and Linux PayPal opens its own page instead.
- A desktop build for Windows on ARM, as an installer and as a portable app, with its own download button and a tile on the App card.
- Three more accent colours: Orange, Teal and Magenta.
- Reactive Mode and Colour Rotation for the rainbow palette. Reactive shows a colour only under the pointer or on what is active; rotation starts the palette one colour further along at every visit.
- A dragged card floats under the pointer while the others make room, and slides into its gap when let go. Escape puts everything back, and with the handle focused the arrow keys move a card one place.

### 🎨 Design

- A new teal logo, in the README banner, the header, the desktop app's icon and the Unraid icon.
- The look follows GlimStone 2.10.1. Noto Sans ships with the app, so the interface looks the same on every system. In the round shape everything you press is a true pill, and a fresh install starts on soft corners.
- Every card heading is a filled badge sitting on the card's top edge, and in rainbow mode each card takes its own colour.
- The language list opens the Settings page.
- The logo sits in a card of its own at the top of the side column, as wide as the card, with the Settings button and its label below it.
- The browser tab shows the square TrickWork icon.
- A switch is a little smaller, and its knob takes the page's ground, so it is dark on the dark theme.
- Reactive Mode, Colour Rotation and the rainbow palette show only while rainbow mode is on, since none of them does anything while it is off.
- A selector's options sit in one groove sized to them, rather than stretched across the card.
- A filled control gets lighter under the pointer, one step up the surface ramp, instead of darker.
- A click on the chosen accent colour opens the colour picker, so the separate custom swatch is gone.
- The reset at the end of a colour row is the size of a swatch and shows only its symbol, whatever the button labels are set to.
- Whichever colour row rainbow mode is not using is dimmed. While rainbow mode is on, an (i) beside Accent says why.
- A dropdown answers the mouse wheel only after it has been clicked or reached with Tab, so scrolling the page past it leaves its value alone.

### ⚡ Improved

- Every desktop download is also attached without the version in its name, so a link to the latest release always reaches the newest build.
- The README has download buttons for every system, and TrickWork has a documentation site at https://junkerderprovinz.github.io/trickwork/. The README is shorter and points to it for installing and building.
- The screenshots show a knight's helmet turned into ASCII art.
- Tidied the code comments and log messages.

### 🐛 Fixed

- The container log opens with the house banner and the name TrickWork, where it showed the old working title.
- A tooltip no longer opens when focus arrives from a click, or when a dialog hands focus back to the control that opened it, so it cannot stay on the page where the pointer no longer is. Keyboard focus still opens it.

## 1.1.0 — 2026-08-22

### ✨ Added

- A Height (rows) slider beside Width (columns), with an aspect-ratio lock toggle next to it. Locked (the default) keeps height following width and the source image's own proportions automatically, exactly as every version before this one already did. Unlocked turns Height into a real, independent control.

### ⚡ Improved

- The container image now also mirrors to Docker Hub (`junkerderprovinz/trickwork`), alongside GHCR.

## 1.0.0 — 2026-08-21

The first public release. TrickWork turns images into proportional-font-aware ASCII art - a rebuild of the abandoned ASCGen2, with characters picked by how much visual "ink" they actually cover at your chosen font instead of by brightness alone.

### ✨ Added

- Core conversion engine: source image → character grid, driven by real measured glyph ink coverage (a canvas-rendered sample of each character, not an assumption that every glyph looks equally "full") - proportional (non-monospace) fonts render correctly instead of looking stretched or squashed.
- Nine of ASCII Gen 2's own original character ramps, fetched and verified byte-for-byte against its real 2011 source archive - including its own weighting mechanic (a character repeated in the ramp claims proportionally more of the brightness range), plus a bonus 70-character "Detailed" ramp for extra tonal range. The character-set field is fully free-text: paste, edit or hand-tune any ramp.
- Live interactive preview with zoom, alongside the source image and an adjustable crop region.
- Levels (black/gamma/white point, with a live histogram), Brightness/Contrast, Invert, Floyd-Steinberg Dithering, and Color output (per-cell average source colour, carried through every export except plain TXT).
- Sharpen and Unsharp Mask.
- Rotate (0/90/180/270°) and horizontal/vertical flip.
- A batch queue: convert several images with the same settings, export them together as one TXT file.
- Undo/redo history with a readable log of what changed, gesture-aware so a whole slider drag undoes as one step.
- Export to TXT, XHTML, RTF or PNG, or copy the active image straight to the clipboard.
- Export/import the full settings object as a JSON file, to save or share a configuration.
- Two ways to run it from one shared TypeScript/Canvas core, always pixel-for-pixel identical: a self-hosted Docker container (amd64 + arm64, with an Unraid Community Applications template) and a desktop app for Windows, macOS and Linux (via Wails - a portable, no-install 64-bit binary on Windows, a `.dmg` on macOS, a plain binary on Linux). Both are stateless - no database, no accounts, nothing to configure beyond the port.

### 🎨 Design

- A full GlimStone-based interface: dark/light/system theme, a Round/Soft/Square shape engine that reshapes every corner across the whole app at once, and an optional Rainbow mode that hands out a distinct colour per control instead of one flat accent.
- Drag-and-drop reorderable sidebar cards, so the working layout matches how you actually use it.
- Translated into 26 languages.
