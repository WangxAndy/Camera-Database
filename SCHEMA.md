# Data guide · 数据说明

Schema 8 · Edition v0.9.0. Files use UTF-8. CSV includes headers, JSON uses null for an unknown scalar and SQLite uses NULL. Stable IDs survive changes of display name, dates and revision.

## Queries

```sql
-- Compare fixed Biogons on successive superwide cameras
SELECT c.year, c.model, l.model, l.year, l.date_kind, l.status
FROM integrated_optics r JOIN inventory c ON c.id = r.camera_id
JOIN inventory l ON l.id = r.lens_id
WHERE c.system = 'Hasselblad' AND r.role = 'taking'
ORDER BY c.year, l.year, l.id;
-- Compare two generations of the 40 mm Distagon at the same aperture
SELECT l.model, s.catalogue_year, s.elements, s.groups, s.length_mm, s.mass_g,
       s.source_url || '#page=' || s.pdf_page AS page
FROM inventory l JOIN lens_specifications s ON s.lens_id=l.id
WHERE l.mount='Rollei 6000' AND l.brand='Zeiss'
      AND s.focal_min_mm=40 AND s.focal_max_mm=40 AND s.open_f_number=4
ORDER BY s.catalogue_year;
-- Pinned downloads for every SL66 model
SELECT i.year, i.model, d.zip, d.blend FROM items i
JOIN downloads d ON d.item_id=i.id WHERE i.mount = 'Rollei SL66' ORDER BY i.year, i.id;
-- Available bodies in one system
SELECT year, model, id FROM cameras WHERE system = 'Leica' ORDER BY year, id;
-- Standalone files by fitting
SELECT i.brand, i.model, a.path, a.sha256
FROM lenses i JOIN assets a ON a.item_id = i.id
WHERE i.mount = 'Leica M' AND a.role = 'exchange' ORDER BY i.year;
-- Examples pictured on bodies
SELECT c.model, l.brand, l.model
FROM pairings p JOIN cameras c ON c.id = p.camera_id JOIN lenses l ON l.id = p.lens_id;
-- Group structure in order from front to back
SELECT lens_id, group_no, count(*) AS element_count
FROM elements GROUP BY lens_id, group_no ORDER BY lens_id, group_no;
-- Alternate assemblies available in the interactive viewer
SELECT camera_id, lens_id, depth_mm, triangles FROM fittings ORDER BY camera_id, depth_mm;
-- Find separately inspectable assemblies and their part counts
SELECT item_id, count(*) AS parts, sum(triangles) AS triangles
FROM components GROUP BY item_id ORDER BY item_id;
-- Records awaiting a model, oldest first
SELECT year, brand, model FROM timeline WHERE status = 'research'
ORDER BY year IS NULL, year, model;
```

| Table or view | Meaning · 含义 |
|---|---|
| inventory, timeline | Every indexed variant including incomplete research. 型号与年代，缺年排在最后。 |
| items, cameras, lenses | Only downloadable models. 仅可下载模型。 |
| assets | Each logical path, size and SHA-256. Use downloads to locate binaries. 每个文件的逻辑路径、字节数和校验值。 |
| downloads | Permanent model links for GLB, Blender, USDZ and ZIP. 各型号对应的模型下载地址。 |
| integrated_optics | Fixed optics, including catalogue entries without a mesh. 固定装配关系，含待建模条目。 |
| pairings | A combination depicted in the collection. 仅记录展示组合，无法据此判断所有镜头的机械兼容性。 |
| fittings | Mesh-checked lens alternatives, installation pose and assembled size. 通过表面检查的换镜组合、安装姿态与整机尺寸。 |
| lens_specifications | Figures printed for a particular version, with year, page, source and caveats. 原厂资料按版本与页码逐条记录。 |
| elements | Optical elements ordered from subject to image, including group membership. 从物方到像方的逐片结构与分组。 |
| components | Group names, node counts and alternate poses. 部件前缀、节点数量、展示位置和旋转角度。 |
| citations, sources | Citations covers the register. Sources covers available models. 全部出处与已有模型出处。 |

Schema 6 adds `downloads` in SQLite, JSON and CSV. The ZIP link pins the last model revision, with v0.6.0 as the baseline for older models. For a JSON asset with `download_url`, use that URL. Other paths are relative to the repository root. Each model ZIP is self-contained. Its metadata uses local filenames. The repository checksum list covers the checked-in files. The release checksum list covers the new packages and individual files in that release.

下载表里的 ZIP 按模型修订版本固定，早期型号统一指向 v0.6.0。JSON 文件项若有 `download_url`，用该链接取文件。其余路径相对仓库根目录。单件 ZIP 解压后的元数据使用包内文件名。仓库和发布页各有独立校验表。

The lens `brand` gives the catalogued maker or brand. `system` groups related equipment under the host camera maker. `mount` gives the nominal family. Coupling, coverage and shutter variants still need checking. `Fixed` denotes an integral lens. Some entries group several mechanical revisions or finishes of one model.

镜头品牌、机身系统与卡口分别记录。同一卡口仍须核对联动方式、像场与快门版本。固定镜头记为 `Fixed`。部分条目合并同一型号的不同机械修订或饰面。

`year` is the chronological key. `date_kind` names the event or evidence. `introduced` is retained for readers of the first catalogue and may be null. `specimen` identifies the photographed configuration when known. `revision` on a model changes when its files change.

`year` 用于排序，具体含义见下表。首发年份不明确时，旧字段 `introduced` 可为空。实物样本的年份单列在 `specimen`。资产版本与目录版本可不同。

| date_kind | English | 中文 |
|---|---|---|
| introduced | Introduction | 推出 |
| announced | Announcement | 发表 |
| available | On sale | 上市记录 |
| production | Production from | 投产 |
| documented | Documented | 文献或实物记录 |
| unknown | Year pending | 年份待核 |
| prototype | Prototype | 原型 |
| circa | Approximate | 约 |
| family | Series | 系列 |

## Geometry · 几何

`xyz_bounds_mm` uses Blender axes and includes every visible part. The first three dimension columns in the flat table are X, Y and Z extents. All scene and exchange coordinates are in metres. Browser previews use the unmodified GLB files. Lens fronts point toward +Z in Blender, +Y in GLB. Camera fronts point toward −Y in Blender, +Z in GLB. An interchangeable lens uses an approximate flange centre for visual layouts. The independent SWA Biogon study uses the centre of the front panel.

外包尺寸含镜头、手柄、卷片轮等突出件，使用 Blender 坐标，数值以毫米记录。场景与交换文件以米为单位。独立镜头的原点取卡口平面中心，便于组装演示。配对不代表每个源文件都提供可拆卸机身。

## Components · 分件

Schema 3 adds [components.csv](components.csv), the SQLite `components` table and optional `assembly.parts` in catalog.json. To isolate a part, match the full prefix, for example `Back__`. The original Blender and GLB transforms give the assembled pose. For a second pose, rotate points and normals about the world's X, Y and Z axes in that order by `rotation_deg` (zero if absent). Then add `offset_mm / 1000` to each position. These operations use Blender axes. In GLB use +X, −Z, +Y respectively for the rotations and translate by `[x, z, -y] / 1000`. On a model with `assembly.kind = hood`, the second pose opens the finder. The other models use an exploded view. A working mechanism or its exact path of motion requires separate measurements. USDZ meshes are merged by finish.

第 3 版结构新增 [分件表](components.csv) 和可选的 `assembly.parts`。按 Blender 对象或 GLB 节点名前缀选件，例如 `Back__`。文件以装配状态保存。切换姿态时，先绕 Blender 世界坐标轴 X、Y、Z 依次旋转 `rotation_deg` 度（缺省为零），再平移 `offset_mm / 1000` 米。GLB 的对应转轴为 +X、−Z、+Y，位移为 `[x, z, -y] / 1000`。若 `assembly.kind` 为 `hood`，第二姿态表示打开取景罩。所列参数仅描述展示姿态，未测量运动轨迹。USDZ 按材质合并，分件请用 Blender 或 GLB。

## Lens changes

Use [fittings.csv](fittings.csv) or the SQLite `fittings` table to find alternate lenses. In each row, `default_lens_id` is already in the camera download. Only `lens_id` needs an additional file. In `catalog.json`, the default is `assembly.lens_id` and the other choices are in `assembly.fittings[]`.

1. Hide every camera object with a name starting with `Lens__`.
2. Load the other lens at its own origin. Rotate the entire lens about X by `rotate_x_deg` degrees, then move it by the flange vector divided by 1000. Use `[x, y, z]` in Blender and `[x, z, -y]` in GLB. Keep the original scales.
3. For an exploded view, apply each component's second pose, including the `Lens` offset for the new lens. For a dimension check, `kit_mm`, `lens_mm` and `spread_mm` give width, depth and height for the assembled camera, the mounted lens alone and the exploded camera.

第 4 版结构增加[换镜表](fittings.csv)。相机文件原配镜头为 `default_lens_id`，另选镜头为该表的 `lens_id`。在 JSON 中，原配镜头对应 `assembly.lens_id`，可选项位于 `assembly.fittings`。

先隐藏机身文件中以 `Lens__` 开头的对象。将独立镜头作为整体，沿原点绕 X 轴旋转 `rotate_x_deg` 度，再按法兰中心坐标平移。Blender 用 `[x, y, z]`，GLB 用 `[x, z, -y]`，毫米除以 1000 换算成米。分解展示时，额外加上各部件位移。三组尺寸依次记录整机、装配朝向的镜头和分解图，顺序均为宽、深、高。

Checks cover the displayed geometry in the assembled and exploded positions. They cannot establish physical clearance during motion, focus calibration or real-world compatibility. 检查只针对展示姿态的网格表面，无法据此推断装卸路径、对焦校准或实物兼容性。

## Lens elements

For a lens with `assembly.kind = optics`, [elements.csv](elements.csv) and the SQLite `elements` table describe the same groups as `assembly.groups`. Numbering starts at 1 at the subject side. Join `(lens_id, component)` to `components(item_id, component)`. The first object in group 3 has `group_no = 3`, `in_group = 1`. A group can contain a single element. The diaphragm has the prefix `Stop__` and is excluded from the element count.

镜片按物方到像方从 1 起编号。用 `lens_id` 与 `component` 关联分件表。`group_no` 表示第几组，`in_group` 为组内序号，`group_size` 为这一组的片数。光圈使用 `Stop__` 前缀。USDZ 按材质合并网格，逐片使用请选 Blender 或 GLB。

The original optical layout uses the saved node transforms with barrel and hood hidden. To display groups apart, move each one along the lens axis by `display_offset_mm` (JSON `section_gaps_mm`) and use `diaphragm_gap_mm` for the stop. The viewer then turns this assembly sideways about Blender Y by −90° and lifts a selected piece along +Z by `lift_mm`. These distances are layout aids. Reported `section_mm`, `train_mm` and `groups_mm` are extents in the original Blender axes. The complete exploded pose uses only the component table.

隐藏镜筒与遮光罩后可按文件原位置查看。分组视图沿光轴增加组间距，再整体横放。移出的部分沿图面向上平移。分组间距、移出量和粘合面微小留缝仅供展示。原件的光学处方、玻璃牌号与镀膜参数均不能从本库推导。

## Moving parts · 可动部件

An optional `assembly.motion` in the JSON catalogue describes a demonstration from the assembled pose. For the clutch and screen, apply it only to nodes starting with `key` followed by two underscores. In a `clutch`, interpolate the Blender translation from zero to `offset_mm`. In a `tilt`, rotate about the X axis through `pivot_mm` from zero to `angle_deg`. The photographed positions correspond to `stops_deg`. A positive angle tilts the screen up. The separate exploded pose still uses the component table.

用 `assembly.motion` 从整机原位演示运动。对焦环和翻折屏的运动只作用于以 `key` 加两个下划线开头的节点。对焦环按 `offset_mm` 平移，翻折屏绕穿过 `pivot_mm` 的 X 轴向上转动，单位为毫米和度。`stops_deg` 给出包含闭合位置的档位。分解图单独采用分件表的坐标。

### Shutter settings · 快门档位

For `shutter`, `rest` and each value in `views` index the `settings` array from zero. Use `time` as a denominator in seconds or the literal Z or T. `top` and `face` in each setting are dial inscriptions. Start in the saved pose. Rotate nodes with prefix `Body__Fast__` through `top_deg` about +Z through `pivot_mm`. Rotate `Body__Slow__` through `face_deg` about −Y through `face_mm`. Both angles are absolute deltas from the saved pose in Blender world axes. All other nodes stay fixed. GLB maps these axes to +Y and +Z respectively.

快门档位从 0 起编号。`time` 是以秒为单位的分母，或标志 Z、T。每次从文件原位出发，用 `top_deg` 绕机顶轴转动 `Body__Fast__`，用 `face_deg` 绕前盘轴转动 `Body__Slow__`。两轴分别沿 Blender 的 +Z、−Y，轴上一点分别由 `pivot_mm` 与 `face_mm` 给出。保持中心螺钉、相机外壳和镜头不动。

### Bellows · 皮腔

For `bellows`, `views` gives [extension in mm, upward angle in degrees, reversed]. Start with unposed Blender world coordinates in mm. Positive extension moves the `carrier` and `lens` towards −Y before rotating both around X through `pivot_mm` by the negative angle. In reverse mounting, first send lens vertices (x,y,z) to (−x, 2 × `mount_y_mm` − `reverse_seat_mm` − y, z). The standard stays upright at infinity. Limit the absolute angle to `tilt_deg` × min(1, extension / `full_tilt_mm`). The interpolation is illustrative.

For the fabric group `key`, keep the rear edge fixed and move the front edge with the carrier. For each neutral (x,y,z), set t = (`rear_y_mm` − y) / (`rear_y_mm` − `front_y_mm`). Interpolate between (x,`rear_y_mm`,z) and the transformed (x,`front_y_mm`,z) using t. Apply the inverse transpose of the local deformation gradient to normals, or regenerate them on the moved mesh. The two mounting states are discrete. The workflow omits disengaging the bayonet, operating the diaphragm and focusing the projected image.

皮腔视图记录伸长量、上仰角和是否反装。镜头与前座先沿 −Y 移动，再绕横轴转动。反装时，先翻转镜头并用前卡口定位。皮腔后缘固定，前缘跟随前座，逐顶点按原始纵向位置插值。中间限位曲线只用于演示。数据库提供两种安装位置，未模拟拆装过程、光圈联动或成像。

## Catalogue specifications

Schema 8 introduces [integrated_optics.csv](integrated_optics.csv), the corresponding SQLite table and `inventory.json.integrated_optics`. The key is `camera_id, lens_id, role`. The taking lens forms the picture. The viewing role is reserved for the upper lens on a twin-lens reflex. Different lenses on one body may describe changes over its production life. A fixed unit never appears in `pairings` or `fittings`. The downloadable example uses `assembly.fixed_lens_id` and a registration point in Blender millimetres.

第 8 版把机身与固定镜头关联起来。拍摄镜头用 `taking`，双反的独立取景镜头预留 `viewing`。同一型号可在不同生产阶段配不同镜头。固定镜头的单独文件供结构研究。不能据此判断可换装。

The SWA uses `motion.type = level`. Body and finder retain their own display elements. For bank b and pitch p in radians, the teaching projection has h = R sin(b) and v = R cos(b) sin(p). Move `Body__Bubble__` by (h,−v,0) and `Finder__Image__` by (h,0,−v) in local Blender mm before turning the assembly about `pivot_mm`. Use the declared `limit_deg` on both axes. These values illustrate a spirit level and one reflection. The eye image, fluid response and calibration are estimates. The separate dark slide uses its own translation along X.

Schema 7 adds [lens_specifications.csv](lens_specifications.csv), the SQLite table of the same name and optional `specifications` in [inventory.json](inventory.json). One observation pairs a lens ID with a source URL and a one-based PDF page. Join on `lens_id` and `source_url` to `citations.item_id` and `citations.url`. A new printing can supply another observation. The web viewer compares records with matching mounts and focal ranges. A match alone says nothing about electronic compatibility.

`catalogue_year` dates the document. `year` and `date_kind` describe the evidence for that variant. A documented year may be later than its introduction. The first series covers 51 lenses from four System 6000 publications (1985, 1989, 1993 and 2006). An indexed lens can have figures while its geometry is still in preparation.

`focal_min_mm` and `focal_max_mm` coincide for a prime. `open_f_number` and `closed_f_number` give the aperture limits. `elements` and `groups` give glass counts. `near_m` is the listed focusing limit in metres. `diameter_mm`, `length_mm` and `mass_g` retain the metric values in that edition. `shutter_reciprocal_s` is the denominator of the fastest marked shutter speed in seconds. A blank value is unreported or inapplicable. Check `note` and `note_zh` before using a figure to scale a reconstruction.

第 7 版在 SQLite、CSV 和总目录 JSON 中加入原厂规格。每一行对应一支镜头和一页原始资料。`catalogue_year` 记录资料年份，`pdf_page` 从文件第一页开始计数。同一型号可有多份资料。镜头条目的 `documented` 年份仅表示该年已有文献或实物记录。

焦距、直径和长度以毫米计，最近对焦距离以米计，重量以克计。最大、最小光圈均记为光圈值，快门栏存最快一档的分母。原表只有倍率时保留空的距离字段。个别资料的镜组数或重量存在冲突，请先看 `note_zh`。建模尺寸另见 `items`。

## Film door

An optional `assembly.film_door` in the JSON catalogue defines a third display pose. From the closed camera, apply its `rotation_deg` followed by `offset_mm` only to nodes whose prefix matches `key`. Keep the current lens on the mount. Its `open_size_mm` describes the stock kit. For a fitted alternative, use `film_mm` from the corresponding fitting. Dimensions use Blender axes.

部分机身在 JSON 中另有 `assembly.film_door`。从合盖的整机开始，只对 `key` 指定的后盖部件先旋转再平移，镜头保留在机身上。开盖的原配尺寸见 `open_size_mm`，换镜后的开盖尺寸见对应组合的 `film_mm`。

## Attribution

Files are covered by [the attribution notice](ATTRIBUTION.md). Each record links to its evidence. The cited photographs remain with their rightsholders.
