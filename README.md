# Camera Database · 相机模型库

Six film cameras from 1954 to 1998. Each camera has an editable Blender scene, portable GLB, spatial USDZ, two optional maps and five studio views. All six were reconstructed from photographs. Dimensions and markings are approximate.

六台胶片相机，横跨 1954 至 1998 年。点击机身查看五个角度和细节，下载整个仓库后可离线打开 [index.html](index.html)。这些模型依据实物照片重建，尺寸和刻字有估算成分。

| Studio view | Year | Camera and lens | Files |
| --- | --- | --- | --- |
| [<img alt="Leica M3" src="cameras/leica-m3/front.jpg" width="172">](cameras/leica-m3/) | 1954 | **[Leica M3](cameras/leica-m3/)**<br>Summicron 5 cm ƒ/2 | [BLEND](cameras/leica-m3/leica-m3.blend) · [GLB](cameras/leica-m3/leica-m3.glb) · [USDZ](cameras/leica-m3/leica-m3.usdz) |
| [<img alt="Rollei 35" src="cameras/rollei-35/front.jpg" width="172">](cameras/rollei-35/) | 1966 | **[Rollei 35](cameras/rollei-35/)**<br>Tessar 40 mm ƒ/3.5 | [BLEND](cameras/rollei-35/rollei-35.blend) · [GLB](cameras/rollei-35/rollei-35.glb) · [USDZ](cameras/rollei-35/rollei-35.usdz) |
| [<img alt="Leica M6" src="cameras/leica-m6/front.jpg" width="172">](cameras/leica-m6/) | 1984 | **[Leica M6](cameras/leica-m6/)**<br>Summicron-M 50 mm ƒ/2 | [BLEND](cameras/leica-m6/leica-m6.blend) · [GLB](cameras/leica-m6/leica-m6.glb) · [USDZ](cameras/leica-m6/leica-m6.usdz) |
| [<img alt="Pentax 645" src="cameras/pentax-645/front.jpg" width="172">](cameras/pentax-645/) | 1984 | **[Pentax 645](cameras/pentax-645/)**<br>SMC Pentax-A 645 75 mm ƒ/2.8 | [BLEND](cameras/pentax-645/pentax-645.blend) · [GLB](cameras/pentax-645/pentax-645.glb) · [USDZ](cameras/pentax-645/pentax-645.usdz) |
| [<img alt="Nikon 35Ti" src="cameras/nikon-35ti/front.jpg" width="172">](cameras/nikon-35ti/) | 1993 | **[Nikon 35Ti](cameras/nikon-35ti/)**<br>Nikkor 35 mm ƒ/2.8 | [BLEND](cameras/nikon-35ti/nikon-35ti.blend) · [GLB](cameras/nikon-35ti/nikon-35ti.glb) · [USDZ](cameras/nikon-35ti/nikon-35ti.usdz) |
| [<img alt="Hasselblad XPan" src="cameras/hasselblad-xpan/front.jpg" width="172">](cameras/hasselblad-xpan/) | 1998 | **[Hasselblad XPan](cameras/hasselblad-xpan/)**<br>45 mm ƒ/4 | [BLEND](cameras/hasselblad-xpan/hasselblad-xpan.blend) · [GLB](cameras/hasselblad-xpan/hasselblad-xpan.glb) · [USDZ](cameras/hasselblad-xpan/hasselblad-xpan.usdz) |

## Use a model · 取用模型

- **BLEND** — Open the editable file in Blender 5.2.5 LTS or a compatible version. Textures are packed. Add your own light and render camera. The lens faces −Y, with Z up.
- **GLB** — Import the self-contained glTF 2.0 file into a viewer or engine. The lens faces +Z, with Y up. The body and lens are at rest.
- **USDZ** — Preview on a compatible Apple device or import into a spatial scene. Y is up. The geometry is batched by material. This file does not include an application or gesture controls.
- **Scale** — All three use metres. The bounds in the catalogue include the lens and protrusions. The nominal body width is a separate reference dimension.
- **Maps** — Apply `contact.png` as scalar occlusion only to the USDZ `body_` materials on UV channel 1 (second UV set). Skip it for GLB and Blender. `floor.png` stores shadow opacity in alpha. Centre it on a 400 × 400 mm receiver under the bounding box with the top of the image toward the camera back.

编辑部件请用 BLEND，通用交换请用 GLB，空间预览请用 USDZ。三者单位均为米。皮革和金属纹理由程序生成，影棚和灯光需自行设置。外形尺寸包含镜头、背带耳等突出部分。附带的机身遮蔽贴图只适配 USDZ 的第二套 UV，桌面阴影按 400 毫米见方使用。

## Query the collection · 检索

[JSON manifest](catalog.json) · [CSV spreadsheet](catalog.csv) · [SQLite database](catalog.sqlite3) · [File hashes](SHA256SUMS)

```sh
sqlite3 -header -column catalog.sqlite3 \
  "SELECT introduced, model, path FROM cameras JOIN assets ON id = item_id WHERE role = 'spatial' ORDER BY introduced, model"
shasum -a 256 -c SHA256SUMS
```

The stable `id` joins an item to its files and sources. `introduced` is the introduction year of the model. `revision` tracks the asset version. Bounds use Blender world axes in millimetres (width, depth, height). `triangles` is the evaluated geometry count. `assets` includes SHA-256 digests, byte sizes and relative paths. The preview images are Cycles renders. Appearance varies with lighting and material support.

数据库可按品牌、年代、画幅和文件类型检索。`items` 保存条目，`assets` 关联文件，`sources` 记录公开参考页。镜头目前随整机提供。独立镜头及数码相机可沿用同一标识规则，详见 [贡献说明](CONTRIBUTING.md)。

## Credit · 署名

[Camera Database](https://github.com/WangxAndy/Camera-Database) by WangxAndy · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) · [License text](LICENSE) · [Attribution and limits](ATTRIBUTION.md)

Commercial reuse is allowed under the license. Credit the author, link to the license, identify your changes and share published adaptations under the same or a compatible license. Brand names and marks identify the subjects. No manufacturer affiliation is implied.

原创部分允许商用。再发布时请署名、附上许可链接、注明改动，并按相同或兼容的许可分享改编作品。商标、品牌和外部参考资料的权利另计。
