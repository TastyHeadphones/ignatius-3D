# St. Ignatius Church, Yotsuya

[Visit the interactive tour](https://tastyheadphones.github.io/ignatius-3D/)

An independent Three.js reconstruction of St. Ignatius Catholic Church in Tokyo, with 27 destinations across five levels. The tour starts in the oval nave. Use **Rooms** to search in English or Japanese, **Floor plan** to choose a level, and the room title for photographs and notes. A link such as [Xavier Chapel](https://tastyheadphones.github.io/ignatius-3D/#xavier) opens a particular location.

![A rendering of the oval sanctuary and its interlaced roof](assets/views/sanctuary.webp)

## Controls

| Action | Mouse or touch | Keyboard |
| --- | --- | --- |
| Look around | Drag or swipe | Arrow keys |
| Walk | Click or tap the floor | W, A, S, D |
| Zoom | Scroll, pinch, or use the + and − controls | + and − |
| Reset camera | Reset view | 0 |
| Choose a room | Rooms or Floor plan | R or M |
| Get help | Question mark | ? |

White dots open architectural notes. Doorway arrows are shortcuts between modeled spaces. The central aisle arrow walks toward the altar. The optional music is synthesized in the browser. Devices without WebGL can use the directory and floor plans to browse still renderings.

## Building and running

The deployed site is static. All images, fonts and the Three.js module are local. No package installation is needed.

- Run `python3 -m http.server 8080` at the project root and open [localhost](http://localhost:8080/).
- Run `npm test` with Node 22 or newer to construct every scene and verify geometry, initial positions, previews, points of interest and route connectivity.
- Pushes to `main` run the [Pages workflow](.github/workflows/pages.yml). It checks the modules and tests before publishing the HTML, stylesheet, source modules, assets and vendor directory.

## What the model represents

The church's [visitor guide and plans](https://ignatius.gr.jp/images/info/about_stignatius_church.pdf) and [architectural introduction](https://ignatius.gr.jp/info/stignatius.html) informed the sanctuary, chapels, organ gallery, courtyard and first two floors. Other references include the parish [English bulletin](https://www.stignatius.jp/files/2024/202409_11Bulletin.pdf), [Magis on Arrupe Hall](https://ignatius.gr.jp/news/magis/magis-202210.pdf), [course listings](https://ignatius.gr.jp/classes/primer_class.html) and [formation groups](https://ignatius.gr.jp/classes/cultivate_class.html).

The model covers the named visitor destinations in the parish guide plus selected parish rooms. It isn't a measured survey. The basement and upper floors beyond 2F have schematic layouts. Furnishings and artwork are approximate throughout. Interiors without a matching visual reference have an **Imagined** label. This virtual visit does not imply that a room is open to the public.

## Credits

The church's printed guide was used as a reference for the drawn floor plans and 3D geometry. The following external photographs are served locally.

| Assets | Photographer and sources | License |
| --- | --- | --- |
| outside, nave, lotus, statue, altar | Alex Tora, Wikimedia Commons, St. Ignatius Church [00](https://commons.wikimedia.org/wiki/File:St._Ignatius_Church_00.jpg), [02](https://commons.wikimedia.org/wiki/File:St._Ignatius_Church_02.jpg), [03](https://commons.wikimedia.org/wiki/File:St._Ignatius_Church_03.jpg), [04](https://commons.wikimedia.org/wiki/File:St._Ignatius_Church_04.jpg), [05](https://commons.wikimedia.org/wiki/File:St._Ignatius_Church_05.jpg) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| organ | MquadratDD, Wikimedia Commons, [Tokyo, Ignatiuskirche, Jehmlich Orgel](https://commons.wikimedia.org/wiki/File:Tokyo,Ignatiuskirche,Jehmlich_Orgel.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| garden | Sergej Majboroda, Poly Haven, [Meadow](https://polyhaven.com/a/meadow), backplate 10 | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |

Images were converted to WebP and some resized. The texture code crops, samples, masks and adjusts colors from these images. Adapted photographs and textures retain their respective licenses. The rendered previews in `assets/views` are available under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), with the image credits above.

- [Three.js r160](vendor/THREE-LICENSE.txt) is distributed under the MIT license.
- [DM Sans](vendor/dmsans-OFL.txt) and [EB Garamond](vendor/ebgaramond-OFL.txt) are distributed under the SIL Open Font License.
