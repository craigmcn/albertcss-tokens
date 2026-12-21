# Figma build reference

These scripts built Alert (`7:21`) in the AlbertCSS Library, cut down to the parts every component
needs. Each one is a separate `use_figma` call (file key `AFRRHGW4oCKhOFhPf3logt`). Load the
`figma:figma-use` and `figma:figma-generate-library` skills first. Pass node IDs between calls as
string literals, because nothing carries over from one call to the next.

## 1. Read before writing

One read-only call: page names, the existing component sets, and the variable names the component
will need. Check every structural variable, not just the colours (`border/width/*`, `spacing/0`,
`radius/*`, `font/size/*`). Spike A's first build missed two.

```js
const vars = await figma.variables.getLocalVariablesAsync();
const want = [
  "semantic/alert/",
  "border/width/",
  "radius/",
  "spacing/",
  "font/size/",
];
return {
  pages: figma.root.children.map((p) => ({ id: p.id, name: p.name })),
  vars: vars
    .filter((v) => want.some((w) => v.name.startsWith(w)))
    .map((v) => v.name),
};
```

## 2. Build: one variant, clone, then rewire

Build the base variant completely: auto layout, children, component properties, bindings. Combine
it into a set and clone it for every other variant. **`clone()` drops every
`componentPropertyReferences`**, and a cloned slot comes back as a plain `FRAME`, so step 3 runs
afterwards. Keep all styling in one `style(node, variant, size)` function, so the base and the
clones are styled by the same code.

A component that shares another's bindings (Textarea from Input) can instead clone the whole
`COMPONENT_SET`: that keeps the property references, so only the differences need changing.

```js
await figma.loadFontAsync({ family: "Inter", style: "Regular" });
const page = figma.root.children.find((p) => p.name === "Alert"); // page per component, A–Z
// A new page: figma.createPage(), then figma.root.insertChild(<index of its A–Z place>, page).
await figma.setCurrentPageAsync(page);

const vars = await figma.variables.getLocalVariablesAsync();
const V = Object.fromEntries(vars.map((v) => [v.name, v]));
const need = (n) => {
  if (!V[n]) throw new Error("Missing variable " + n); // fail before anything is half-built
  return V[n];
};
const paint = (n) =>
  figma.variables.setBoundVariableForPaint(
    { type: "SOLID", color: { r: 0, g: 0, b: 0 } },
    "color",
    need(n),
  );

function style(c, variant, size) {
  const sm = size === "sm";
  c.fills = [paint("semantic/alert/default/bg")];
  c.strokes = [paint(`semantic/alert/${variant}/border`)];
  for (const s of [
    "strokeTopWeight",
    "strokeRightWeight",
    "strokeBottomWeight",
    "strokeLeftWeight",
  ])
    c.setBoundVariable(s, need("border/width/base"));
  for (const r of [
    "topLeftRadius",
    "topRightRadius",
    "bottomLeftRadius",
    "bottomRightRadius",
  ])
    c.setBoundVariable(r, need("radius/md"));
  c.setBoundVariable("paddingLeft", need("spacing/2"));
  c.setBoundVariable("paddingRight", need("spacing/2"));
  // An em-based CSS value stays a literal; say so in the set's description.
  c.paddingTop = c.paddingBottom = sm ? 0 : 8;
  // Opacities are CSS literals too, and easy to miss (Spike A did): copy every one.
  c.children.find((n) => n.name === "Icon").opacity = sm ? 0.75 : 0.5;
  c.children.find((n) => n.name === "alert__close").opacity = sm ? 0.75 : 0.5;
  c.findOne((n) => n.name === "Message").fills = [
    paint(`semantic/alert/${variant}/text`),
  ];
}

const c = figma.createComponent();
page.appendChild(c);
c.name = "Variant=default, Size=base";
c.layoutMode = "HORIZONTAL";
c.resize(488, 52); // resize() resets both sizing modes to FIXED, so it comes first
c.primaryAxisSizingMode = "FIXED";
c.counterAxisSizingMode = "AUTO"; // hug height; clones copy whatever this is

const slot = c.createSlot();
slot.name = "Icon"; // later lookups use the name: type is SLOT only until cloned
// A new slot is a fixed 100 × 100 box: give it auto layout (both axes AUTO) so it
// hugs its content, or the component is 100px wide (Icon was).
// ... text, close button and other children ...

const pMsg = c.addComponentProperty("Message", "TEXT", "Alert message");
const pDis = c.addComponentProperty("Dismissible", "BOOLEAN", false);
const pIcon = c.addComponentProperty("Show icon", "BOOLEAN", false);
slot.componentPropertyReferences = {
  ...slot.componentPropertyReferences, // keeps the SLOT property createSlot() made
  visible: pIcon,
};
c.findOne((n) => n.name === "Message").componentPropertyReferences = {
  characters: pMsg,
};
c.children.find((n) => n.name === "alert__close").componentPropertyReferences =
  { visible: pDis };
style(c, "default", "base");

const set = figma.combineAsVariants([c], page);
set.name = "Alert";
for (const size of ["base", "sm"])
  for (const variant of ["default", "info", "success", "danger", "warning"]) {
    if (variant === "default" && size === "base") continue;
    const v = c.clone();
    set.appendChild(v);
    v.name = `Variant=${variant}, Size=${size}`;
    style(v, variant, size);
  }
// An image placeholder: figma.createImage(figma.base64Decode(pngBase64)) as an IMAGE fill,
// with lockAspectRatio() on the layer. strokesIncludedInLayout = true sizes like border-box.
// A call that throws is rolled back whole, so rerun it rather than assume partial changes.
// Lay variants out in a grid, then resize the set to fit. The default variant is
// the top-left one, not the first child: put the default values in the first row and column.
// Write the description whole: reading it returns HTML-escaped text, so an edit
// in place escapes apostrophes again on every write.
set.description =
  "What it is, what each property does, and which values stay literal and why.";
return {
  setId: set.id,
  props: Object.keys(set.componentPropertyDefinitions), // check the slot's is "Icon#…"
  variants: set.children.map((v) => ({ id: v.id, name: v.name })),
};
```

A focus ring is a `DROP_SHADOW` with `spread` and `radius: 0`, its colour bound with
`setBoundVariableForEffect`. **Figma only draws shadow spread on a frame that clips its content**,
so set `clipsContent = true` on every variant that has one (Button's ring was invisible until it
was). Review-frame rows and columns must not clip, or they cut the ring off. A shadow also needs
a visible fill to spread from: a transparent component (Link) draws no ring with no fill or a 0%
one. Use an `OUTSIDE` stroke of the ring's width instead, bound to the same `focusRing` variable
(its scopes include `STROKE_COLOR`), with `strokesIncludedInLayout = false`. Don't try a 0%
fill: `setBoundVariableForPaint` drops the paint's opacity, and setting it afterwards didn't
persist to the next call.

A text style owns `textDecoration`: on a layer with a style applied, an underline set by
`textDecoration` or `setRangeTextDecoration` reads back in the same call and is gone in the
next. For underlined text (Link), set the values on the layer and bind the font size instead of
applying the style. Check anything you override on a styled layer in a separate call.

For a component with interaction states (Button), make `State` a variant axis and build every
variant with the same `make(variant, size, state)` function instead of cloning: nothing to rewire
afterwards. Add the text property on the set after `combineAsVariants`, then point each variant's
text at it.

A text property added on the set replaces every variant's own text with the property's default
once it's referenced (Form field's group variants showed the field's help text): pick a default
that reads right in every variant, or set the text on the instances in the review frame.

Auto-layout frames clip their content by default. A part meant to overflow, as a list marker
hangs past the indent, needs `clipsContent = false` on every frame around it, its own and each
parent's (List's "iii." was cut to "ii." until the item frames stopped clipping too).

Don't give a text property the same name as a variant axis (Card's `Title` axis and `Title`
text): both show in `componentPropertyDefinitions` and the Code Connect template can't tell them
apart. Name text properties `<Thing> text`. A property that changes a colour (Input's placeholder) can't be a boolean, which only
hides a layer: make it a `true`/`false` variant axis, which Figma shows as a toggle. CSS borders take up space, so set
`strokesIncludedInLayout = true` on bordered frames, or each one is 1px short per border.
An absolutely positioned child (Select's caret) is placed from the frame's outer edge, while CSS
`background-position` measures from inside the border: take the border width off.

Setting `characters` renames an auto-named text layer to its content, so a name set before it is
lost and later lookups by name fail: set `name` after `characters`, and `autoRename = false`. A
wrapping text layer (`textAutoResize = "HEIGHT"`) needs `resize()` to a real width before
`layoutSizingHorizontal = "FILL"`, or it stays 0 wide and grows hundreds of px tall (Heading did).
`resize()` also turns auto height off, so set `textAutoResize = "HEIGHT"` after it, not before:
Label's sm and lg text stayed at the 24px it was resized to (28 and 32px tall, not 25 and 38).
Font weight binds like size: `text.setBoundVariable("fontWeight", v)` on a node or a text style,
after setting a `fontName` whose style matches the weight.

A percentage radius can't be bound: `radius.circle` is `50%` and Figma radii are pixels only, so a
round control (Radio) sets half its size as a literal and says so in the description. A mark drawn
inside a bordered box (Checkbox's tick) sits in a `clipsContent` frame with an `INSIDE` stroke, so
the box stays 1em with its border inside it, as CSS `border-box` sizing has it.

A failed `use_figma` call rolled back completely in this file, so a fixed retry was safe. Still run
a read-only check of the page before retrying, in case it didn't.

## 3. Rewire every variant and re-assert hug sizing

Property keys get a `#id` suffix, so find them by prefix on the set. Rewire every variant, including
the base one. A slot that came back as a frame still takes `slotContentId`. Replace `"7:21"` (Alert's
set) with the `setId` step 2 returned, here and in steps 4 and 5.

```js
const set = await figma.getNodeByIdAsync("7:21");
const defs = Object.keys(set.componentPropertyDefinitions);
const key = (p) => {
  const k = defs.find((d) => d.startsWith(p + "#"));
  if (!k) throw new Error("No component property " + p); // an undefined key unwires silently
  return k;
};
for (const v of set.children) {
  // Alert's resize() came after hug was set, so every clone was fixed at 52 (sm should be 29).
  v.counterAxisSizingMode = "AUTO";
  v.findOne((n) => n.name === "Message").componentPropertyReferences = {
    characters: key("Message"),
  };
  v.children.find(
    (n) => n.name === "alert__close",
  ).componentPropertyReferences = {
    visible: key("Dismissible"),
  };
  v.children.find((n) => n.name === "Icon").componentPropertyReferences = {
    visible: key("Show icon"),
    slotContentId: key("Icon"),
  };
}
return {
  // One distinct row means every variant is wired the same way.
  refs: [
    ...new Set(
      set.children.map((v) =>
        v.children
          .map(
            (k) =>
              k.name +
              ":" +
              Object.keys(k.componentPropertyReferences || {}).join("+"),
          )
          .join(" "),
      ),
    ),
  ],
  heights: set.children.map(
    (v) => `${v.name}: ${Math.round(v.height * 10) / 10}`,
  ),
};
```

## 4. Audit bindings by name

Write the expected variable name for each property of each variant, then compare. "Is bound" isn't
enough: value-matched bindings look complete and point at the wrong token. This sample checks one
corner and one side; extend it to every field `style()` binds (all four corners and sides, both
paddings, every child's fills) so "N/N" means all of them.

```js
const set = await figma.getNodeByIdAsync("7:21");
const name = async (id) =>
  (await figma.variables.getVariableByIdAsync(id))?.name;
const problems = [];
let checked = 0;
for (const v of set.children) {
  const [, variant] = /Variant=(\w+)/.exec(v.name);
  const check = async (label, alias, want) => {
    checked++;
    const got = await name(alias?.id);
    if (got !== want) problems.push(`${v.name} ${label}: ${got} ≠ ${want}`);
  };
  const b = v.boundVariables;
  await check("fill", b.fills?.[0], "semantic/alert/default/bg");
  await check("stroke", b.strokes?.[0], `semantic/alert/${variant}/border`);
  await check("radius", b.topLeftRadius, "radius/md");
  await check("stroke width", b.strokeTopWeight, "border/width/base");
  await check("padding left", b.paddingLeft, "spacing/2");
  const msg = v.findOne((n) => n.name === "Message");
  await check(
    "text",
    msg.boundVariables.fills?.[0],
    `semantic/alert/${variant}/text`,
  );
  await check("font size", msg.boundVariables.fontSize?.[0], "font/size/base");
}
return { checked, problems };
```

Report the result as "N/N bindings checked by name". Compare effect spreads with a tolerance: 3.2 comes back as 3.2000000477.

Then check that every bound paint also _shows_ its bound value. A main component can keep drawing
the placeholder colour under the binding (the `paint()` helper's black), while its instances render
correctly: Alert's set showed nine black backgrounds this way (#100). Compare each paint's raw colour
with what the variable resolves to, and rebind the ones that differ on a paint of that colour (a
fresh black placeholder would only repeat the bug):

```js
const set = await figma.getNodeByIdAsync("7:21");
const sameRgb = (a, b) =>
  ["r", "g", "b"].every((k) => Math.abs(a[k] - b[k]) < 0.01);
const stale = [];
for (const node of [set, ...set.findAll(() => true)])
  for (const k of ["fills", "strokes"]) {
    if (!Array.isArray(node[k])) continue; // figma.mixed on mixed-style text
    let changed = false;
    const next = [];
    for (const p of node[k]) {
      const id = p.boundVariables?.color?.id;
      const v = id && (await figma.variables.getVariableByIdAsync(id));
      if (id && !v) stale.push(`${node.id} ${k} missing variable ${id}`);
      if (!v) {
        next.push(p);
        continue;
      }
      const { r, g, b } = v.resolveForConsumer(node).value;
      if (sameRgb({ r, g, b }, p.color)) {
        next.push(p);
        continue;
      }
      stale.push(`${node.id} ${k} ${v.name}`);
      const base = {
        type: "SOLID",
        color: { r, g, b },
        opacity: p.opacity ?? 1,
      };
      next.push(figma.variables.setBoundVariableForPaint(base, "color", v));
      changed = true;
    }
    if (changed) node[k] = next;
  }
return stale; // what was rebound; run again and it should be empty
```

A text node's `boundVariables` for a text property (`fontSize`, `fontWeight`) is a list, one
alias per styled range, not a single alias: read `[0].id`, or every entry, or a bound weight
audits as unbound (Badge did).

## 5. Review frame, one column per mode

Instances of the variants that match the main stories, in a Light column and a Dark column. Setting
the `Color` collection's mode on each column shows both modes' bindings in one screenshot.

```js
const set = await figma.getNodeByIdAsync("7:21");
const page = figma.root.children.find((p) => p.name === "Alert");
await figma.setCurrentPageAsync(page);
await figma.loadFontAsync({ family: "Inter", style: "Regular" });
const color = (await figma.variables.getLocalVariableCollectionsAsync()).find(
  (c) => c.name === "Color",
);
const surface = (await figma.variables.getLocalVariablesAsync()).find(
  (v) => v.name === "semantic/surface/default",
);
const key = (p) =>
  Object.keys(set.componentPropertyDefinitions).find((k) =>
    k.startsWith(p + "#"),
  );

const reviewName = "Alert — review (Light | Dark)";
page.findChildren((n) => n.name === reviewName).forEach((n) => n.remove()); // safe to re-run
const review = figma.createAutoLayout("HORIZONTAL");
review.name = reviewName;
page.appendChild(review);
review.x = set.x + set.width + 80; // clear of the set, never at 0,0
for (const mode of color.modes) {
  const col = figma.createAutoLayout("VERTICAL");
  col.name = mode.name;
  col.itemSpacing = 16;
  col.paddingTop = col.paddingBottom = col.paddingLeft = col.paddingRight = 24;
  col.fills = [
    figma.variables.setBoundVariableForPaint(
      { type: "SOLID", color: { r: 1, g: 1, b: 1 } },
      "color",
      surface,
    ),
  ];
  review.appendChild(col);
  col.setExplicitVariableModeForCollection(color, mode.modeId);
  for (const variant of ["default", "info", "success", "danger", "warning"]) {
    const i = set.children
      .find((c) => c.name === `Variant=${variant}, Size=base`)
      .createInstance();
    col.appendChild(i);
    i.setProperties({ [key("Message")]: `${variant} alert` });
  }
  // Add the edge cases the stories cover too: wrapping text, small size, optional parts on.
}
return { reviewId: review.id };
```

Then `get_screenshot` of the review frame, and compare it with Storybook in both colour schemes.
