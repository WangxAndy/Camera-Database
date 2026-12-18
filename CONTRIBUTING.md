# Contributing · 参与维护

## Correct a detail

Open an issue with the item ID, revision, part, a link to the relevant variant and the viewing angle. For a geometry change, attach a pair of renders with matched pose and focal length. Link to external reference material instead of uploading copyrighted photographs.

指出细节问题时，请给出机型编号、版本、部件、对应年代或型号的参考页和观察方向。几何修改请用同机位前后对照。外部照片只给出处。

## Add or update an item

1. Keep each item’s lowercase, hyphenated ID stable. Use `cameras/<id>/` for a camera or `lenses/<id>/` for a standalone lens. Record `type` as `camera` or `lens`. Cameras can use `film` or `digital` in `medium`. Leave unknown or inapplicable fields null. A year is the model introduction, never a guess based on the serial number.
2. Identify the body variant and attached lens. Separate public reference dimensions from measured model bounds. Document errors and estimates. Use distinct IDs for materially different variants.
3. Include an editable model, GLB, USDZ and corresponding renders. Use metres. Remove machine paths, private metadata, unused data blocks and linked files. Avoid scripts, executable content, unrelated scenes and reference scans. Include maps only when applicable.
4. Reopen the source and both exchange files. Compare the rest pose, bounding box, triangle counts and contact surfaces. Check glass, visible text and texture orientation in independent viewers. Record the test scope.
5. Maintain `catalog.json`, `catalog.csv` and `catalog.sqlite3` together. Increment the changed item’s `revision` and regenerate `SHA256SUMS`. The SQLite tables are `items`, `assets` and `sources`. The `cameras` view selects only camera records.
6. Credit all contributors and identify any AI assistance. Only contribute work you can license under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Disclose dependencies and any rights that are not included.

新增相机或独立镜头时保持编号稳定，注明代际、实物参考值和建模估值。每次变更都要同步三个索引、条目版本和校验值，在可编辑模型与两种交换格式中复核几何和材质。请说明制作方法、授权来源和仍需校对的部件。
