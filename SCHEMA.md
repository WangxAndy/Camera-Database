# Data guide · 数据说明

Schema 3 · Edition v0.3.0. Files use UTF-8. CSV includes headers, JSON uses null for an unknown scalar and SQLite uses NULL. Stable IDs survive changes of display name, dates and revision.

## Queries

```sql
-- Available bodies in one system
SELECT year, model, id FROM cameras WHERE system = 'Leica' ORDER BY year, id;
-- Standalone files by fitting
SELECT i.brand, i.model, a.path, a.sha256
FROM lenses i JOIN assets a ON a.item_id = i.id
WHERE i.mount = 'Leica M' AND a.role = 'exchange' ORDER BY i.year;
-- Examples pictured on bodies
SELECT c.model, l.brand, l.model
FROM pairings p JOIN cameras c ON c.id = p.camera_id JOIN lenses l ON l.id = p.lens_id;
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
| assets | One row per object file, render or optional map. 路径相对库根目录，每个文件均附校验值。 |
| pairings | A combination depicted in the collection. 仅记录展示组合，无法据此判断所有镜头的机械兼容性。 |
| components | Group names, node counts and alternate poses. 部件前缀、节点数量、展示位置和旋转角度。 |
| citations, sources | Citations covers the register. Sources covers available models. 全部出处与已有模型出处。 |

The lens `brand` gives the catalogued maker or brand. `system` groups related equipment under the host camera maker. `mount` gives the nominal family. Coupling, coverage and shutter variants still need checking. `Fixed` denotes an integral lens. Some entries group several mechanical revisions or finishes of one model.

镜头品牌、机身系统与卡口分别记录。同一卡口仍须核对联动方式、像场与快门版本。固定镜头记为 `Fixed`。部分条目合并同一型号的不同机械修订或饰面。

`year` is the chronological key. `date_kind` names the event or evidence. `introduced` is retained for readers of the first catalogue and may be null. `specimen` identifies the photographed configuration when known. `revision` on a model changes when its files change.

`year` 用于排序，具体含义见下表。首发年份不明确时，旧字段 `introduced` 可为空。实物样本的年份单列在 `specimen`。资产版本与目录版本可不同。

| date_kind | English | 中文 |
|---|---|---|
| introduced | Introduction | 推出 |
| announced | Announcement | 发表 |
| production | Production from | 投产 |
| documented | Documented | 实物记录 |
| unknown | Year pending | 年份待核 |
| prototype | Prototype | 原型 |
| circa | Approximate | 约 |
| family | Series | 系列 |

## Geometry · 几何

`xyz_bounds_mm` uses Blender axes and includes every visible part. The first three dimension columns in the flat table are X, Y and Z extents. All scene and exchange coordinates are in metres. Browser previews use the unmodified GLB files. Lens fronts point toward +Z in Blender, +Y in GLB. Camera fronts point toward −Y in Blender, +Z in GLB. A lens `datum` at the flange is approximate and intended for visual layouts.

外包尺寸含镜头、手柄、卷片轮等突出件，使用 Blender 坐标，数值以毫米记录。场景与交换文件以米为单位。独立镜头的原点取卡口平面中心，便于组装演示。配对不代表每个源文件都提供可拆卸机身。

## Components · 分件

Schema 3 adds [components.csv](components.csv), the SQLite `components` table and optional `assembly.parts` in catalog.json. To isolate a part, match the full prefix, for example `Back__`. The original Blender and GLB transforms give the assembled pose. For a second pose, rotate points and normals about the world's X, Y and Z axes in that order by `rotation_deg` (zero if absent). Then add `offset_mm / 1000` to each position. These operations use Blender axes. In GLB use +X, −Z, +Y respectively for the rotations and translate by `[x, z, -y] / 1000`. On a model with `assembly.kind = hood`, the second pose opens the finder. The other models use an exploded view. A working mechanism or its exact path of motion requires separate measurements. USDZ meshes are merged by finish.

第 3 版结构新增 [分件表](components.csv) 和可选的 `assembly.parts`。按 Blender 对象或 GLB 节点名前缀选件，例如 `Back__`。文件以装配状态保存。切换姿态时，先绕 Blender 世界坐标轴 X、Y、Z 依次旋转 `rotation_deg` 度（缺省为零），再平移 `offset_mm / 1000` 米。GLB 的对应转轴为 +X、−Z、+Y，位移为 `[x, z, -y] / 1000`。若 `assembly.kind` 为 `hood`，第二姿态表示打开取景罩。所列参数仅描述展示姿态，未测量运动轨迹。USDZ 按材质合并，分件请用 Blender 或 GLB。

## Attribution

Files are covered by [the attribution notice](ATTRIBUTION.md). Each record links to its evidence. The cited photographs remain with their rightsholders.
