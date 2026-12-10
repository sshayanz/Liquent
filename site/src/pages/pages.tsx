import { Slider } from "liquent";
import { lazy, Suspense, use, useState, type ComponentType, type ReactNode } from "react";

import { Md, useLang, useT, type Lang } from "../i18n";

import Captioned from "../examples/backdrop";
import Corners from "../examples/corners";
import Lens from "../examples/lens";
import { Code } from "../ui/code";
import { Page, Props, type Prop } from "../ui/page";
import { WALLPAPERS, type WallpaperName } from "../backdrops/wallpaper";
import { Link } from "../router";

/** Links in the docs' text to the site's own pages, kept in the page's language. */
export const useDocLink = () => (href: string, label: ReactNode) => <Link href={href}>{label}</Link>;
import { Hero } from "../ui/hero";
import { Preview, type Scene } from "../ui/preview";

// The examples in each other language: their own words in it, written out by
// scripts/translate-examples.mjs ahead of a build. Each language's load
// together, and only once a page in it is opened.
interface Local {
  modules: Record<string, ComponentType>;
  sources: Record<string, string>;
}
const LOCAL: Record<Lang, () => Promise<Local>> = {
  en: () => import("../examples-en"),
  fa: () => import("../examples-i18n/fa/index"),
  ru: () => import("../examples-i18n/ru/index"),
  de: () => import("../examples-i18n/de/index"),
};
const loading = new Map<Lang, Promise<Local>>();
const localOf = (lang: Lang) => {
  let found = loading.get(lang);
  if (!found) loading.set(lang, (found = LOCAL[lang]()));
  return found;
};

/** An example in the page's language, falling back to its English. Suspends while the language's examples load. */
function exampleOf(name: string, lang: Lang): { Demo: ComponentType; code: string } {
  const english = use(localOf("en"));
  const local = lang === "en" ? english : use(localOf(lang));
  return {
    Demo: local.modules[name] ?? english.modules[name]!,
    code: local.sources[name] ?? english.sources[name]!,
  };
}

const WALLPAPER_NAMES = Object.keys(WALLPAPERS) as WallpaperName[];

function Example({ name, scene, without, height, bleed }: { name: string; scene?: Scene; without?: WallpaperName[]; height?: number; bleed?: boolean }) {
  const { Demo, code } = exampleOf(name, useLang());
  return (
    <Preview code={code} scene={scene} without={without} height={height} bleed={bleed}>
      <Demo />
    </Preview>
  );
}

const NATIVE = (element: string): Prop => ({
  name: "...props",
  type: element,
  description: "Everything else is passed to the element, including className, style and ref.",
});

// What the first page's lens is made of, each set by a slider: its size, and five of Glass's custom properties (see Theming).
const LENS = [
  { name: "size", label: "Size", min: 80, max: 240, step: 2, from: 150, places: 0 },
  { name: "depth", label: "Depth", min: 0.05, max: 1, step: 0.01, from: 0.55, places: 2 },
  { name: "bend", label: "Bend", min: -1, max: 3, step: 0.05, from: 1.7, places: 2 },
  { name: "dispersion", label: "Dispersion", min: 0, max: 3, step: 0.05, from: 1.4, places: 2 },
  { name: "zoom", label: "Zoom", min: 1, max: 2, step: 0.01, from: 1.29, places: 2 },
  { name: "blur", label: "Frost", min: 0, max: 12, step: 0.5, from: 0, places: 1 },
] as const;
type LensSettings = Record<(typeof LENS)[number]["name"], number>;

/** A lens to drag about over a picture, under the sliders that set what it's made of. */
function LensDemo({ height = 420 }: { height?: number }) {
  const T = useT();
  const [lens, setLens] = useState(() => Object.fromEntries(LENS.map((setting) => [setting.name, setting.from])) as LensSettings);
  return (
    <>
      <div className="lens-settings" role="group" aria-label={T("Lens")}>
        {LENS.map(({ name, label, min, max, step, places }) => (
          <div key={name}>
            <span>
              {T(label)}
              <output>{lens[name].toFixed(places)}</output>
            </span>
            <Slider aria-label={T(label)} min={min} max={max} step={step} value={lens[name]} onValueChange={(value) => setLens((now) => ({ ...now, [name]: value }))} />
          </div>
        ))}
      </div>
      <Preview code={exampleOf("lens", useLang()).code} scene="strands" height={height}>
        <Lens {...lens} />
      </Preview>
    </>
  );
}

/** Glass, a button and a segmented control, their corners shaped by the slider over them: round at 0, a squircle's at 1. */
function CornersDemo() {
  const T = useT();
  const [squircle, setSquircle] = useState(1);
  // What the slider sets, as CSS has it: a round corner is superellipse(1), and a squircle's superellipse(2).
  const shape = squircle <= 0 ? "round" : squircle >= 1 ? "squircle" : `superellipse(${(1 + squircle).toFixed(2)})`;
  return (
    <>
      <div className="lens-settings" role="group" aria-label={T("Corners")}>
        <div>
          <span>
            {T("Squircle")}
            <output>{shape}</output>
          </span>
          <Slider aria-label={T("Squircle")} min={0} max={1} step={0.05} value={squircle} onValueChange={setSquircle} />
        </div>
      </div>
      <Preview code={exampleOf("corners", useLang()).code} scene="valley" height={400}>
        <Corners shape={shape} />
      </Preview>
    </>
  );
}

function Introduction() {
  const T = useT();
  return (
    <article className="page page-home">
      <Hero />
      <Fidelity />
      <h2 className="home-head">{T("Play with the lens")}</h2>
      {/* The examples' sources come apart from the page: the rest of it shows meanwhile. */}
      <Suspense fallback={<div style={{ minHeight: 520 }} />}>
        <LensDemo />
      </Suspense>
    </article>
  );
}

/** How the glass was matched to iOS 27: the first page's account of it, in pictures. */
function Fidelity() {
  const T = useT();
  return (
    <section className="fidelity">
      <p className="device-note">
        <Md text="**Performance.** Glass bends, frosts and lights what's behind it on every frame, which takes a lot of processing. On older or low-end phones it may not run smoothly: it runs best on an iPhone 11 or newer, or a phone of the same class." />
      </p>
      <h2 id="ios-27" className="home-head">{T("Modelled on iOS 27, frame by frame")}</h2>
      <p className="home-lead">
        <Md text="Liquent follows Apple's Liquid Glass design as iOS 27 draws it. Its tab bar and segmented control weren't drawn by eye: they were measured from screen recordings of iOS 27.2, frame by frame, and fitted to them." />
      </p>
      <figure className="fidelity-figure">
        <img src="/fidelity/band.svg" width={720} height={300} alt={T("The bend's curve: how far in the lens draws what's behind it, from its rim to 21% of its height.")} loading="lazy" />
        <figcaption>
          <Md text="**The curve of the bend.** Through the lifted lens, iOS draws the bar a tenth thinner. How far it pulls at each depth into the lens was read off the recordings and fitted by least squares: nothing at the rim, the most at 9% of the lens's height, gone by 21%." />
        </figcaption>
      </figure>
      <div className="fidelity-grid">
        <figure className="fidelity-figure">
          <img src="/fidelity/lift.webp" width={1380} height={392} alt={T("The tab bar's lens lifting, in six frames.")} loading="lazy" />
          <figcaption>
            <Md text="**The lift, frame by frame.** Held, the selection rises into a lens: it grows, magnifies the label under it 1.2 times, and bends the bar behind it, the bend growing as it lifts so it never switches on at a visible strength." />
          </figcaption>
        </figure>
        <figure className="fidelity-figure">
          <img src="/fidelity/browsers.webp" width={1598} height={260} alt={T("The same lens in Chrome and in Safari.")} loading="lazy" />
          <figcaption>
            <Md text="**In every browser.** Chrome bends what's behind glass with an SVG filter. Safari, and every browser on iPhone, can't, so there the lens draws the bend itself with WebGL. The two are compared side by side, in screenshots taken in both browsers." />
          </figcaption>
        </figure>
      </div>
      <p className="fidelity-note">
        <Md text="Liquent is an independent project, not made or endorsed by Apple. Liquid Glass and iOS are Apple's trademarks." />
      </p>
    </section>
  );
}

function Installation() {
  const T = useT();
  const link = useDocLink();
  return (
    <Page title={T("Installation")} lead={<Md text="Install the package and use the components. Their styles come with them." />}>
      <Code plain>npm install liquent</Code>
      <Code>{`import { Button, Switch } from "liquent";

export function Settings() {
  return (
    <div>
      <Switch aria-label="Wi-Fi" defaultChecked />
      <Button variant="filled">Continue</Button>
    </div>
  );
}`}</Code>
      <p>
        <Md text="Requires React 18 or later. Works with any bundler and with server rendering." />
      </p>
      <p className="device-note">
        <Md text="**Performance.** Glass bends, frosts and lights what's behind it on every frame, which takes a lot of processing. On older or low-end phones it may not run smoothly: it runs best on an iPhone 11 or newer, or a phone of the same class." />
      </p>
      <h2>{T("Dark mode")}</h2>
      <p>
        <Md text={'Glass follows the system\'s appearance. To set it yourself, put `data-theme="light"` or `data-theme="dark"` on any ancestor.'} />
      </p>
      <Code>{`<html data-theme="dark">`}</Code>
      <h2>{T("Languages and right to left")}</h2>
      <p>
        <Md text={'Every component works right to left: set `dir="rtl"` on the page or on any part of it. `LiquentProvider` sets the words the components say on their own, as an icon button\'s name, in English, Persian, German or Russian.'} />
      </p>
      <Code>{`import { LiquentProvider } from "liquent";

<html dir="rtl" lang="fa">
  <LiquentProvider locale="fa">…</LiquentProvider>
</html>`}</Code>
      <h2>{T("Agent skill")}</h2>
      <p>
        <Md text="Teach your coding agent to build with Liquent, or to turn the interface you have into Liquid Glass. See [Agent skill](/docs/skill)." link={link} />
      </p>
      <Code plain>npx skills add sshayanz/liquent</Code>
    </Page>
  );
}

function Skill() {
  const T = useT();
  return (
    <Page title={T("Agent skill")} lead={<Md text="Teach your coding agent to build with Liquent, or to turn the interface you already have into Liquid Glass." />}>
      <Code plain>npx skills add sshayanz/liquent</Code>
      <p>
        <Md text="It adds a skill named `liquent` to your project, for Claude Code, Cursor, Codex and other agents that read skills. The agent uses it whenever the work involves Liquent; call it by name to be sure." />
      </p>
      <h2>{T("Convert an existing app")}</h2>
      <p>
        <Md text="In a project that already has an interface, built with shadcn/ui, Radix, MUI or components of your own, ask for it to be converted:" />
      </p>
      <Code plain>/liquent make my app liquid glass</Code>
      <ul>
        {[
          "It installs Liquent and finds the controls you have: buttons, fields, selects, switches, tabs, dialogs, sheets, sidebars.",
          "Each is replaced with its Liquent counterpart, keeping its state, its handlers and its labels.",
          "Glass is given something to be over, a picture or the page's own content, marked so it bends in every browser.",
          "Styling that Liquent takes the place of is removed; your layout and your logic are left as they are.",
        ].map((line) => (
          <li key={line}>
            <Md text={line} />
          </li>
        ))}
      </ul>
      <p>
        <Md text="Name a part to convert only that: `/liquent convert the settings page`. Read the diff as you would any other change." />
      </p>
      <h2>{T("Build something new")}</h2>
      <Code plain>/liquent build a settings sheet with a slider and two switches</Code>
      <p>
        <Md text="The skill knows which component to reach for, how each is composed and controlled, how to theme them with `--lq-*` properties, and the mistakes to avoid." />
      </p>
    </Page>
  );
}

/** What glass needs of the page behind it: the Glass page's last section. */
function Backdrops() {
  const T = useT();
  return (
    <>
      <h2 id="backdrops">{T("Backdrops")}</h2>
      <p>
        <Md text="Chrome bends whatever is behind the glass. For Safari and Firefox, add `data-liquent-backdrop` to the image, video or container behind it." />
      </p>
      {/* The picture is the example's own, so it's shown over the plain page alone. */}
      <Preview code={exampleOf("backdrop", useLang()).code} scene="plain" without={WALLPAPER_NAMES} height={320}>
        <div data-theme="dark" style={{ display: "contents" }}>
          <Captioned photo={WALLPAPERS.valley.src} />
        </div>
      </Preview>
      <p>
        <Md text={'Without it, the glass still frosts there but doesn\'t bend. Images from another site need CORS headers and `crossOrigin="anonymous"`.'} />
      </p>
    </>
  );
}

const TOKENS: [string, string][] = [
  ["--lq-glass", "The glass's tint."],
  ["--lq-blur", "How far glass frosts its backdrop, in px."],
  ["--lq-glass-bend", "How far the rim bends, as a share of the bevel's width. Below 0 it bends the other way, squeezing the picture at the rim as a magnifying glass does."],
  ["--lq-glass-depth", "Over a picture, the bevel's width as a share of half the glass's shorter side. At 1 the glass is a dome: a lens. Glass only; the controls' lenses are tuned."],
  ["--lq-glass-dispersion", "How far the rim splits colours. 0 turns it off."],
  ["--lq-glass-zoom", "Over a picture, how much the glass magnifies it about its centre. 1 by default. Glass only."],
  ["--lq-rim-shine", "How bright the light on the rim is, from 0 to 1."],
  ["--lq-press-stretch", "Whether a drag stretches and squashes pressed glass: normal, the default, or none."],
  ["--lq-corner-shape", "The shape of every corner: round, the default, or squircle."],
  ["--lq-glass-tint", "How see-through all glass is, as iOS's Liquid Glass setting: 0 clear, 0.5 iOS's default, 1 tinted. LiquentProvider's glass prop sets it too."],
  ["--lq-press-grow", "How much a tab bar or segmented control grows while held: 1.04 and 1.08 by default, as iOS 27's."],
  ["--lq-lens-magnify", "How much larger a lifted lens draws the labels under it: 1.2 on a tab bar, as iOS 27's, 1 on a segmented control."],
  ["--lq-tab-lit", "How much lighter a tab's accent is under the lifted lens, as a colour and share to mix in."],
  ["--lq-tab-backdrop-bend", "How far a tab bar's lifted lens draws in the bar and page behind it. Its default is fitted to iOS 27.2."],
  ["--lq-tab-backdrop-dispersion", "How far that bend splits colours. 0 turns it off."],
  ["--lq-segment-backdrop-bend", "How far a segmented control's lifted lens draws in the track and page behind it."],
  ["--lq-segment-bend", "How far a segmented control's lifted lens draws in the labels crossing its rim."],
  ["--lq-tab-rim-shine", "How bright the halo along a tab bar lens's top and bottom is on a dark page. 1 by default."],
  ["--lq-lens-outline", "The hairline round a lifted lens."],
  ["--lq-segment-thumb", "A segmented control's selected segment: a grey pill on a light page, as iOS 27's."],
  ["--lq-fill", "The accent colour of filled buttons and sliders."],
  ["--lq-on", "A switch's track when on."],
  ["--lq-off", "A switch's track when off."],
  ["--lq-destructive", "The colour of destructive actions."],
  ["--lq-foreground", "Text and icons on glass."],
];

function Theming() {
  const T = useT();
  return (
    <Page title={T("Theming")} lead={<Md text="Every colour and every property of the glass is a CSS custom property. Set them on any ancestor." />}>
      <Code>{`.toolbar {
  --lq-fill: #ff2d55;
  --lq-glass: rgb(255 255 255 / 0.2);
  --lq-glass-dispersion: 1;
}`}</Code>
      <div className="props">
        <table>
          <thead>
            <tr>
              <th>{T("Property")}</th>
              <th>{T("What it sets")}</th>
            </tr>
          </thead>
          <tbody>
            {TOKENS.map(([name, text]) => (
              <tr key={name}>
                <td>
                  <code>{name}</code>
                </td>
                <td>
                  <Md text={text} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        <Md text="Glass turns opaque under `prefers-reduced-transparency` and `prefers-contrast: more`, and its springs settle at once under `prefers-reduced-motion`." />
      </p>
      <h2 id="stretch-and-squash">{T("Stretch and squash")}</h2>
      <p>
        <Md text="Pressed and dragged, glass stretches along the drag, squashes across it and follows the pointer a little. To turn that off, set `--lq-press-stretch` to `none`: on `:root` for the whole app. The glass still lights up and grows under the press." />
      </p>
      <Code>{`:root {
  --lq-press-stretch: none;
}`}</Code>
      <p>
        <Md text="`normal`, the default, turns it back on for what's inside. It reaches everything that answers a press this way: `Button`, `Toolbar`, `Stepper`, interactive `Glass` and a menu's card. Press each of these, and drag." />
      </p>
      <Example name="press" height={240} />
      <h2 id="corners">{T("Corners")}</h2>
      <p>
        <Md text="Corners are round. For squircles, set `--lq-corner-shape` to `squircle`: on `:root` for the whole app." />
      </p>
      <Code>{`:root {
  --lq-corner-shape: squircle;
}`}</Code>
      <CornersDemo />
      <p>
        <Md text="For one piece of glass, set CSS's [`corner-shape`](https://developer.mozilla.org/en-US/docs/Web/CSS/corner-shape) on it instead. It works in Chrome and Edge 139 and Safari 27.3. Other browsers keep corners round." />
      </p>
      <h2 id="refraction">{T("Refraction")}</h2>
      <p>
        <Md text={'Glass bends what\'s behind it. To turn that off, put `data-liquent-refraction="off"` on any ancestor: `<html>` for the whole app. The glass keeps its frost, its tint and the light on its rim.'} />
      </p>
      <Code>{`<html data-liquent-refraction="off">`}</Code>
      <p>
        <Md text={'Remove it, or set it to `"on"`, to turn bending back on. The nearest one above the glass decides, so a part of the page can differ from the rest, and it can change at any time. Menus open outside that part: set it on `<html>` to reach them.'} />
      </p>
      <Example name="refraction" scene="strands" height={320} />
      <p>
        <Md text="In Chrome, bending is most of what glass costs. A page with a lot of large glass runs smoother without it." />
      </p>
    </Page>
  );
}

/** A list of lines of the docs, each translated with its marks. */
function Lines({ lines }: { lines: string[] }) {
  return (
    <ul>
      {lines.map((line) => (
        <li key={line}>
          <Md text={line} />
        </li>
      ))}
    </ul>
  );
}

function ModalNotes() {
  const T = useT();
  return (
    <>
      <h2>{T("Parts")}</h2>
      <Lines
        lines={[
          "`Modal.Header` is the bar: `Modal.Title` names the modal, `Modal.Action` sits in the far corner.",
          "`Modal.Close` closes it: the cross with nothing in it, a Button with a label.",
          "`Modal.Body` scrolls under the header; `Modal.Footer` holds the buttons.",
        ]}
      />
      <p>
        <Md text="Each is also exported by name, as `ModalHeader`. The `title`, `closeButton`, `action` and `footer` props make the same parts." />
      </p>
    </>
  );
}

function SidebarNotes() {
  const T = useT();
  return (
    <>
      <h2>{T("Parts")}</h2>
      <Lines
        lines={[
          "`SidebarProvider` holds the sidebar and the content beside it; `SidebarInset` is that content, and `SidebarTrigger` shows and hides the sidebar.",
          "`Sidebar` is the glass, with `SidebarHeader`, `SidebarContent` and `SidebarFooter`.",
          "`SidebarGroup` is a section: `SidebarGroupLabel`, `SidebarGroupAction` and `SidebarGroupContent`.",
          "`SidebarMenu` lists rows: `SidebarMenuItem`, `SidebarMenuButton`, `SidebarMenuBadge`, `SidebarMenuAction`, and `SidebarMenuSub` for rows under a row.",
          "`useSidebar()` gives `state`, `open`, `setOpen` and `toggleSidebar`.",
        ]}
      />
      <p>
        <Md text="`--lq-sidebar-width` (240px), `--lq-sidebar-width-icon` (50px) and `--lq-sidebar-glass` set its width and colour." />
      </p>
    </>
  );
}

function ScrollAreaNotes() {
  const T = useT();
  return (
    <>
      <p>
        <Md text="Lay your bar over the area's top and give its depth as `bar`. A `foot` does the same at the bottom." />
      </p>
      <h2>{T("In a sidebar")}</h2>
      <p>
        <Md text="Wrap `SidebarContent` in the area, and the header and footer are laid over it for you." />
      </p>
      <Code>{`<Sidebar>
  <SidebarHeader>
    <SidebarTrigger />
    <SearchField placeholder="Search" />
  </SidebarHeader>
  <ScrollArea bar={102} foot={56}>
    <SidebarContent>…</SidebarContent>
  </ScrollArea>
  <SidebarFooter>…</SidebarFooter>
</Sidebar>`}</Code>
    </>
  );
}

function ToolbarNotes() {
  const T = useT();
  return (
    <>
      <h2>{T("What goes in items")}</h2>
      <Lines
        lines={[
          "**A list of buttons** becomes one group, on one piece of glass. Each button has a `label` and an `icon`, and `onSelect` for what it does. Give it `href` to make it a link, `disabled` to turn it off, and `pressed` to show it as on.",
          '**`"spacer"`** pushes everything after it to the far end of the bar.',
          "**Anything else**, such as a `ToolbarTitle` or a `SearchField`, sits in the bar as it is, at the same height as the buttons.",
        ]}
      />
    </>
  );
}

function ToastNotes() {
  return (
    <p>
      <Md text="Put one `Toaster` on the page, once; `toast()` shows a toast there from anywhere. They lie across the top of the window, are read out politely by screen readers, and a push up sends one away." />
    </p>
  );
}

interface Doc {
  title: string;
  lead: string;
  usage: string;
  /** `without` names the pictures an example isn't offered over: the ones where over 15% of its text and icons fall under 3:1 against what's behind them. */
  examples: { name: string; title?: string; text?: string; scene?: Scene; without?: WallpaperName[]; height?: number; bleed?: boolean }[];
  props: Prop[];
  notes?: ReactNode;
}

const COMPONENTS: Record<string, Doc> = {
  glass: {
    title: "Glass",
    lead: "The material itself. Every other component is built on it.",
    usage: `import { Glass } from "liquent";\n\n<Glass style={{ borderRadius: 24, padding: 16 }}>…</Glass>`,
    examples: [
      {
        name: "glass",
        without: ["glow"],
        text: "Regular frosts what's behind it. Clear lets it through, for over pictures and video. With no variant, it's the glass the controls are made of. Press one, and drag.",
      },
      {
        name: "glass-lens",
        scene: "strands",
        title: "As a lens",
        text: "The glass takes its shape from its border radius. A circle is a lens: drag it, and set what it's made of.",
      },
      {
        name: "glass-tint",
        title: "Tint",
        text: "A tint colours the glass and still shows what's behind it.",
      },
    ],
    props: [
      { name: "variant", type: `"regular" | "clear"`, description: "Which of Apple's two glasses it is. Left out, it's the glass every Liquent control is made of." },
      { name: "interactive", type: "boolean", default: "false", description: "Whether it answers a press: lit under the pointer, grown, and flexed after a drag." },
      { name: "tint", type: "string", description: "A colour that tints the glass." },
      NATIVE("HTMLAttributes<HTMLDivElement>"),
    ],
    notes: <Backdrops />,
  },
  button: {
    title: "Button",
    lead: "A button of glass, or filled with the accent colour for the primary action.",
    usage: `import { Button } from "liquent";\n\n<Button variant="filled">Continue</Button>`,
    examples: [
      { name: "button", scene: "ocean" },
      { name: "button-icon", title: "With an icon", text: "An icon alone makes the button a circle.", scene: "ocean" },
    ],
    props: [
      { name: "variant", type: `"glass" | "filled"`, default: `"glass"`, description: "Clear glass, or filled with the accent colour." },
      { name: "icon", type: "ReactNode", description: "Shown before the label." },
      { name: "destructive", type: "boolean", default: "false", description: "Marks an action that deletes or can't be undone." },
      { name: "tint", type: "string", description: "Any CSS colour: the label of a glass button, the fill of a filled one." },
      { name: "loading", type: "boolean", default: "false", description: "Busy with what it was pressed for: a Spinner takes its icon's place, and it takes no presses." },
      { name: "size", type: `"sm" | "md" | "lg"`, description: "Its height: 28, 32 or 40 px. With none, its own, or the size of the Modal it's in." },
      NATIVE("ButtonHTMLAttributes<HTMLButtonElement>"),
    ],
  },
  switch: {
    title: "Switch",
    lead: "A toggle whose thumb lifts into a lens of clear glass while it's held.",
    usage: `import { Switch } from "liquent";\n\n<Switch aria-label="Wi-Fi" defaultChecked />`,
    examples: [{ name: "switch", scene: "ocean" }],
    props: [
      { name: "checked", type: "boolean", description: "Whether it's on, when controlled." },
      { name: "defaultChecked", type: "boolean", default: "false", description: "Whether it starts on, when uncontrolled." },
      { name: "onCheckedChange", type: "(checked: boolean) => void", description: "Called when it's toggled or dragged over." },
      NATIVE("ButtonHTMLAttributes<HTMLButtonElement>"),
    ],
  },
  slider: {
    title: "Slider",
    lead: "A value on a track. Held, the thumb becomes a lens that magnifies the track beneath it.",
    usage: `import { Slider } from "liquent";\n\n<Slider aria-label="Volume" defaultValue={40} />`,
    examples: [{ name: "slider", scene: "valley" }],
    props: [
      { name: "value", type: "number", description: "The value, when controlled." },
      { name: "defaultValue", type: "number", default: "min", description: "The starting value, when uncontrolled." },
      { name: "onValueChange", type: "(value: number) => void", description: "Called as the value changes." },
      { name: "min", type: "number", default: "0", description: "The least value." },
      { name: "max", type: "number", default: "100", description: "The greatest value." },
      { name: "step", type: "number", default: "1", description: "The size of each step." },
      NATIVE("InputHTMLAttributes<HTMLInputElement>"),
    ],
  },
  "segmented-control": {
    title: "Segmented Control",
    lead: "A choice between a few options, under a thumb that lifts into a lens over the labels.",
    usage: `import { SegmentedControl } from "liquent";\n\n<SegmentedControl items={items} defaultValue="week" />`,
    examples: [{ name: "segmented-control", scene: "valley" }],
    props: [
      { name: "items", type: "{ value: string; label: ReactNode }[]", description: "The segments, in order." },
      { name: "value", type: "string | null", description: "The selected segment, when controlled." },
      { name: "defaultValue", type: "string | null", description: "The segment selected at first, when uncontrolled." },
      { name: "onValueChange", type: "(value: string) => void", description: "Called when a segment is chosen." },
      { name: "size", type: `"sm" | "md" | "lg"`, description: "Its height: 28, 32 or 40 px. With none, its own, or the size of the Modal it's in." },
      NATIVE("HTMLAttributes<HTMLDivElement>"),
    ],
  },
  "tab-bar": {
    title: "Tab Bar",
    lead: "A row of tabs on glass whose selection lifts into a lens while held.",
    usage: `import { TabBar } from "liquent";\n\n<TabBar items={items} defaultValue="home" />`,
    examples: [{ name: "tab-bar", scene: "ocean" }],
    props: [
      { name: "items", type: "TabBarItem[]", description: "The tabs: a value, a label, and optionally an icon and an href." },
      { name: "value", type: "string | null", description: "The selected tab, when controlled." },
      { name: "defaultValue", type: "string | null", description: "The tab selected at first, when uncontrolled." },
      { name: "onValueChange", type: "(value: string) => void", description: "Called when a tab is chosen." },
      { name: "link", type: "ElementType", default: `"a"`, description: "The component for tabs with an href, such as a router's Link." },
      NATIVE("HTMLAttributes<HTMLDivElement>"),
    ],
  },
  menu: {
    title: "Menu",
    lead: "A button that opens a menu of actions, growing out of the button as it does on iOS.",
    usage: `import { Menu } from "liquent";\n\n<Menu aria-label="More" items={[{ label: "Rename" }]} />`,
    examples: [
      { name: "menu", height: 360 },
      {
        name: "menu-icons",
        title: "With icons",
        text: "Give an action an icon to draw it ahead of its label.",
        height: 400,
      },
    ],
    props: [
      { name: "items", type: `(MenuItem | "separator")[]`, description: "The actions: a label, and optionally an icon, onSelect, destructive and disabled." },
      { name: "aria-label", type: "string", description: "Names the trigger and the menu." },
      { name: "icon", type: "ReactNode", description: "The trigger's icon. An ellipsis by default." },
      { name: "align", type: `"start" | "end"`, default: `"end"`, description: "The edge of the trigger the menu lines up with: its end is the right edge, and the left where text runs right to left." },
    ],
  },
  "context-menu": {
    title: "Context Menu",
    lead: "A menu of glass that opens where an area is right-clicked.",
    usage: `import { ContextMenu } from "liquent";\n\n<ContextMenu aria-label="Photo" items={[{ label: "Rename" }]}>\n  <img src="/photo.jpg" alt="" />\n</ContextMenu>`,
    examples: [{ name: "context-menu", scene: "valley", height: 360 }],
    props: [
      { name: "items", type: `(MenuItem | "separator")[]`, description: "The actions, as a Menu's: a label, and optionally an icon, onSelect, destructive and disabled." },
      { name: "aria-label", type: "string", description: "Names the menu." },
      { name: "disabled", type: "boolean", default: "false", description: "Leaves the area with the browser's own menu." },
      { name: "onOpenChange", type: "(open: boolean) => void", description: "Called as the menu opens and closes." },
      { name: "children", type: "ReactNode", description: "What the area holds." },
      NATIVE("HTMLAttributes<HTMLDivElement>"),
    ],
  },
  sheet: {
    title: "Sheet",
    lead: "A sheet of glass that slides up from the bottom edge. Drag it between heights, or down to close it.",
    usage: `import { Sheet } from "liquent";\n\n<Sheet aria-label="Share" open={open} onOpenChange={setOpen}>\n  …\n</Sheet>`,
    examples: [
      { name: "sheet", scene: "plain", height: 220 },
      {
        name: "sheet-close",
        title: "Title, close button and action",
        text: "closeButton, title and action put a bar across the sheet's top.",
        scene: "plain",
        height: 220,
      },
      {
        name: "sheet-snap",
        title: "Snap points",
        text: "The heights it rests at: fractions of the window, or lengths in pixels.",
        scene: "plain",
        height: 220,
      },
      {
        name: "sheet-full-width",
        title: "Full width",
        text: "fullWidth spans the bottom edge.",
        scene: "plain",
        height: 220,
      },
    ],
    props: [
      { name: "open", type: "boolean", description: "Whether it's open, when controlled." },
      { name: "defaultOpen", type: "boolean", default: "false", description: "Whether it starts open, when uncontrolled." },
      { name: "onOpenChange", type: "(open: boolean) => void", description: "Called as it asks to open or close." },
      { name: "snapPoints", type: "(number | string)[]", description: "The heights it rests at, least first: its own height, in pixels or as a fraction of the window's. Without any, it's as tall as what it holds." },
      { name: "activeSnapPoint", type: "number | string | null", description: "The snap point it rests at, when controlled." },
      { name: "setActiveSnapPoint", type: "(snapPoint: number | string | null) => void", description: "Called with the snap point a drag leaves it at." },
      { name: "dismissible", type: "boolean", default: "true", description: "Whether a drag down, Escape or a press outside closes it." },
      { name: "fadeFromIndex", type: "number", description: "The snap point, by its place in snapPoints, from which the page behind dims. Below it the page stays clear. Left out, it dims at the tallest; 0 dims it at every height." },
      { name: "handle", type: "boolean", default: "true", description: "Whether it shows a grabber along its top edge." },
      { name: "title", type: "ReactNode", description: "Its name, centred in a bar along its top. It labels the sheet, unless an aria-label does." },
      { name: "closeButton", type: "boolean", default: "false", description: "Whether it has a button to close it: at its top's far corner, or the near one when there's an action." },
      { name: "action", type: "ReactNode", description: "What sits at its top's far corner, such as a Done button." },
      { name: "fullWidth", type: "boolean", default: "false", description: "Whether it spans the window's bottom edge, instead of floating a little in from the edges." },
      NATIVE("HTMLAttributes<HTMLDialogElement>"),
    ],
  },
  dialog: {
    title: "Dialog",
    lead: "A card of glass that asks or says one thing, and holds the page until it's answered.",
    usage: `import { Dialog } from "liquent";\n\n<Dialog open={open} onOpenChange={setOpen} title="Delete “Notes”?" actions={…} />`,
    examples: [{ name: "dialog", scene: "plain", without: ["strands"], height: 220 }],
    props: [
      { name: "open", type: "boolean", description: "Whether it's open, when controlled." },
      { name: "defaultOpen", type: "boolean", default: "false", description: "Whether it starts open, when uncontrolled." },
      { name: "onOpenChange", type: "(open: boolean) => void", description: "Called as it asks to open or close." },
      { name: "title", type: "ReactNode", description: "What it asks or says, in a line. Names the dialog." },
      { name: "description", type: "ReactNode", description: "More about it, under the title." },
      { name: "actions", type: "ReactNode", description: "The buttons along its bottom edge." },
      { name: "dismissible", type: "boolean", default: "true", description: "Whether Escape or a press outside closes it. When it isn't, it's an alert dialog." },
      NATIVE("HTMLAttributes<HTMLDialogElement>"),
    ],
  },
  modal: {
    title: "Modal",
    lead: "A panel of glass in the middle of the window: a title bar, a footer, and content that scrolls between them.",
    usage: `import { Modal } from "liquent";

<Modal open={open} onOpenChange={setOpen}>
  <Modal.Header>
    <Modal.Title>New project</Modal.Title>
    <Modal.Close />
  </Modal.Header>
  <Modal.Body>…</Modal.Body>
  <Modal.Footer>
    <Modal.Close>Cancel</Modal.Close>
    <Button variant="filled">Create</Button>
  </Modal.Footer>
</Modal>

// The same, in props
<Modal open={open} onOpenChange={setOpen} title="New project" footer={…}>
  …
</Modal>`,
    examples: [
      { name: "modal", scene: "plain", height: 220 },
      {
        name: "modal-scroll",
        scene: "plain",
        height: 220,
        title: "An action, and more than fits",
        text: "Taller than the window, what it holds scrolls under the bar.",
      },
      {
        name: "modal-compact",
        height: 220,
        title: "Compact",
        text: "size gives every control inside one height: here sm, as in a Mac's panels.",
      },
    ],
    notes: <ModalNotes />,
    props: [
      { name: "open", type: "boolean", description: "Whether it's open, when controlled." },
      { name: "defaultOpen", type: "boolean", default: "false", description: "Whether it starts open, when uncontrolled." },
      { name: "onOpenChange", type: "(open: boolean) => void", description: "Called as it asks to open or close." },
      { name: "title", type: "ReactNode", description: "What it's for, in its top bar. Names the modal." },
      { name: "closeButton", type: "boolean", default: "true", description: "A button in its top corner that closes it, even when it isn't dismissible." },
      { name: "action", type: "ReactNode", description: "What sits in its top's far corner, such as a Done button. The close button then takes the near one." },
      { name: "footer", type: "ReactNode", description: "The buttons along its bottom edge." },
      { name: "dismissible", type: "boolean", default: "true", description: "Whether Escape or a press outside closes it." },
      { name: "size", type: `"sm" | "md" | "lg"`, description: "The height of every Button, Input, Select, Stepper and Segmented Control inside that sets none: 28, 32 or 40 px." },
      NATIVE("HTMLAttributes<HTMLDialogElement>"),
    ],
  },
  sidebar: {
    title: "Sidebar",
    lead: "A collapsible column of glass beside a window's content, put together from parts.",
    usage: `import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader,
  SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger,
} from "liquent";

<SidebarProvider>
  <Sidebar aria-label="Mail" defaultValue="inbox">
    <SidebarHeader>
      <SidebarTrigger />
    </SidebarHeader>
    <SidebarContent>
      <SidebarGroup>
        <SidebarGroupLabel>Mailboxes</SidebarGroupLabel>
        <SidebarGroupContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton value="inbox">
                <Tray />
                <span>Inbox</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
    </SidebarContent>
  </Sidebar>
  <SidebarInset>…</SidebarInset>
</SidebarProvider>`,
    examples: [
      { name: "sidebar", height: 600, bleed: true },
      {
        name: "sidebar-icon",
        title: "Down to its icons",
        text: 'With `collapsible="icon"` it closes to a rail of its icons, and a row\'s `tooltip` names it there. It starts closed here.',
        height: 420,
        bleed: true,
      },
      {
        name: "sidebar-rows",
        title: "Rows that hold more",
        text: 'A `size="lg"` row holds anything, as a conversation in Messages or a city in Weather. The selection takes the accent colour from `--lq-sidebar-selection`, as in Settings.',
        height: 520,
        bleed: true,
      },
      {
        name: "sidebar-scroll",
        title: "A list that scrolls under the header",
        text: "Wrap `SidebarContent` in a `ScrollArea` and give it the header's depth as `bar`. The header then lies over the list, and the rows blur and fade as they pass up behind it, as under a window's toolbar.",
        height: 420,
        bleed: true,
      },
    ],
    notes: <SidebarNotes />,
    props: [
      { name: "SidebarProvider defaultOpen", type: "boolean", default: "true", description: "Whether the sidebar starts open, when uncontrolled." },
      { name: "SidebarProvider open", type: "boolean", description: "Whether the sidebar is open, when controlled." },
      { name: "SidebarProvider onOpenChange", type: "(open: boolean) => void", description: "Called as the sidebar is shown or hidden." },
      { name: "SidebarProvider shortcut", type: "string | false", default: `"b"`, description: "The key that, with ⌘ or Ctrl, shows and hides it." },
      { name: "SidebarProvider breakpoint", type: "number", default: "768", description: "Narrower than this many px, the sidebar lies over the content rather than beside it." },
      { name: "Sidebar collapsible", type: `"offcanvas" | "icon" | "none"`, default: `"offcanvas"`, description: "How it collapses: off the edge, down to a rail of its icons, or not at all." },
      { name: "Sidebar side", type: `"start" | "end"`, default: `"start"`, description: "The edge of the content it's on. Put it after the content for the end." },
      { name: "Sidebar value", type: "string | null", description: "The open row's value, when controlled." },
      { name: "Sidebar defaultValue", type: "string | null", description: "The row open to start with, when uncontrolled." },
      { name: "Sidebar onValueChange", type: "(value: string) => void", description: "Called as another row is opened." },
      { name: "SidebarMenuButton value", type: "string", description: "What the row is known by to the Sidebar's value, which a press on it sets. Also on SidebarMenuSubButton." },
      { name: "SidebarMenuButton isActive", type: "boolean", description: "Marks the open row yourself, in place of value. Also on SidebarMenuSubButton." },
      { name: "SidebarMenuButton render", type: "ReactElement", description: `An element to draw the row as, in place of a button: <a href="…" />, or a router's link. Also on SidebarMenuSubButton.` },
      { name: "SidebarMenuButton size", type: `"sm" | "default" | "lg"`, default: `"default"`, description: "lg is a taller row that holds anything." },
      { name: "SidebarMenuButton tooltip", type: "ReactNode", description: "Its label, shown beside it once the sidebar is down to its icons." },
      { name: "SidebarGroup collapsible", type: "boolean", description: "Lets its label show and hide its content. Also on SidebarMenuItem, for the rows under it, with defaultOpen, open and onOpenChange." },
      { name: "SidebarMenuAction showOnHover", type: "boolean", description: "Shows it only while the pointer or the keyboard is on its row." },
      NATIVE("Each part's element"),
    ],
  },
  toolbar: {
    title: "Toolbar",
    lead: "The bar at the top of a window. Its buttons sit together on pieces of glass.",
    usage: `import { Toolbar, ToolbarTitle } from "liquent";\n\n<Toolbar\n  aria-label="Library"\n  items={[\n    [{ label: "Back", icon: <ChevronLeft /> }],\n    <ToolbarTitle title="Library" subtitle="24 albums" />,\n    "spacer",\n    <SearchField />,\n  ]}\n/>`,
    examples: [
      { name: "toolbar", scene: "valley", height: 220 },
      {
        name: "window",
        title: "In a window",
        text: "A whole window: a sidebar on one side and the content under the bar, as on a Mac.",
        scene: "ocean",
        height: 540,
      },
    ],
    notes: <ToolbarNotes />,
    props: [
      { name: "items", type: "ToolbarEntry[]", description: "What the bar holds, from start to end. See What goes in items, below." },
      { name: "ToolbarTitle title", type: "ReactNode", description: "The window's title. When there isn't room, the title gets shorter first, so the buttons always fit." },
      { name: "ToolbarTitle subtitle", type: "ReactNode", description: "A smaller second line under the title: how many items there are, or where you are." },
      NATIVE("HTMLAttributes<HTMLDivElement>"),
    ],
  },
  "scroll-area": {
    title: "Scroll Area",
    lead: "A view that scrolls under a bar: what passes behind the bar blurs and fades.",
    usage: `import { ScrollArea, Toolbar } from "liquent";\n\n<div style={{ position: "relative", display: "flex", flexDirection: "column", height: 400 }}>\n  <Toolbar style={{ position: "absolute", inset: "0 0 auto", zIndex: 1 }} items={items} />\n  <ScrollArea bar={52}>…</ScrollArea>\n</div>`,
    examples: [{ name: "scroll-area", scene: "plain", height: 400 }],
    notes: <ScrollAreaNotes />,
    props: [
      { name: "bar", type: "number | string", description: "How deep the bar over its top is, in px or as a CSS length." },
      { name: "foot", type: "number | string", description: "How deep what lies over its bottom is, such as a sidebar's footer. What scrolls softens under it too." },
      NATIVE("HTMLAttributes<HTMLDivElement>"),
    ],
  },
  input: {
    title: "Input",
    lead: "A text field on glass.",
    usage: `import { Input } from "liquent";\n\n<Input aria-label="Name" placeholder="Name" />`,
    examples: [
      { name: "input", without: ["glow"] },
      {
        name: "input-trailing",
        without: ["glow"],
        title: "At its far end",
        text: "trailing puts a unit, a key or a button after the text; clearable adds the button that empties it.",
      },
    ],
    props: [
      { name: "value", type: "string", description: "The text, when controlled." },
      { name: "defaultValue", type: "string", default: `""`, description: "The starting text, when uncontrolled." },
      { name: "onValueChange", type: "(value: string) => void", description: "Called as the text changes." },
      { name: "icon", type: "ReactNode", description: "Shown before the text." },
      { name: "trailing", type: "ReactNode", description: "Shown after the text: a unit, a key, a button." },
      { name: "clearable", type: "boolean", default: "false", description: "Whether it has a button that clears it, once it has text. A search field has one unless this is false." },
      { name: "size", type: `"sm" | "md" | "lg"`, description: "Its height: 28, 32 or 40 px. With none, its own, or the size of the Modal it's in." },
      NATIVE("InputHTMLAttributes<HTMLInputElement>"),
    ],
  },
  "search-field": {
    title: "Search Field",
    lead: "An input for searching: a magnifier, a placeholder and a clear button.",
    usage: `import { SearchField } from "liquent";\n\n<SearchField aria-label="Search" />`,
    examples: [
      { name: "search-field", scene: "valley", without: ["glow"] },
      {
        name: "search-field-shortcut",
        scene: "valley",
        without: ["glow"],
        title: "A key that brings the caret",
        text: "A kbd in trailing shows the key until there's text, when the clear button takes its place.",
      },
    ],
    props: [NATIVE(`Omit<InputProps, "type">`)],
  },
  checkbox: {
    title: "Checkbox",
    lead: "A checkbox, as on macOS. It's the browser's own input.",
    usage: `import { Checkbox } from "liquent";\n\n<label><Checkbox defaultChecked /> Show hidden files</label>`,
    examples: [{ name: "checkbox", scene: "plain", without: ["strands"] }],
    props: [
      { name: "checked", type: "boolean", description: "Whether it's ticked, when controlled." },
      { name: "defaultChecked", type: "boolean", default: "false", description: "Whether it starts ticked, when uncontrolled." },
      { name: "onCheckedChange", type: "(checked: boolean) => void", description: "Called as it's ticked or unticked." },
      { name: "indeterminate", type: "boolean", default: "false", description: "Neither on nor off: some of what it stands for is on." },
      NATIVE("InputHTMLAttributes<HTMLInputElement>"),
    ],
  },
  combobox: {
    title: "Combobox",
    lead: "A field of glass that lists what matches as you type.",
    usage: `import { Combobox } from "liquent";\n\n<Combobox aria-label="City" items={[{ value: "Lisbon" }, { value: "Paris" }]} onValueChange={setCity} />`,
    examples: [
      { name: "combobox", scene: "ocean", without: ["strands"], height: 380 },
      {
        name: "combobox-modal",
        scene: "plain",
        height: 220,
        title: "In a modal",
        text: "The list opens over whatever the field is in.",
      },
    ],
    props: [
      { name: "items", type: "ComboboxItem[]", description: "What can be chosen: a value, optionally a label to read as, and optionally disabled." },
      { name: "value", type: "string | null", description: "The chosen item's value, or null with none chosen, when controlled." },
      { name: "defaultValue", type: "string | null", default: "null", description: "The value it starts with, when uncontrolled." },
      { name: "onValueChange", type: "(value: string | null) => void", description: "Called as an item is chosen, and with null as the field is left empty." },
      { name: "inputValue", type: "string", description: "What's typed in the field, when controlled." },
      { name: "onInputValueChange", type: "(text: string) => void", description: "Called as what's typed changes, as to fetch the items that match it." },
      { name: "filter", type: "(item: ComboboxItem, text: string) => boolean", description: "Whether an item is listed for what's typed. Defaults to its label holding it, in either case." },
      { name: "size", type: `"sm" | "md" | "lg"`, description: "Its field's height: 28, 32 or 40 px. With none, its own, or the size of the Modal it's in." },
      { name: "empty", type: "ReactNode", default: '"No results"', description: "What the list says when nothing matches." },
      { name: "icon", type: "ReactNode", description: "Shown before the text." },
      { name: "name", type: "string", description: "Submits the chosen value with a form under this name." },
      NATIVE("InputHTMLAttributes<HTMLInputElement>"),
    ],
  },
  "radio-group": {
    title: "Radio Group",
    lead: "A choice of one from a few, as macOS radio buttons. They're the browser's own inputs.",
    usage: `import { RadioGroup } from "liquent";\n\n<RadioGroup aria-label="Appearance" defaultValue="auto" items={[{ value: "auto", label: "Automatic" }]} />`,
    examples: [{ name: "radio-group", scene: "plain", without: ["strands"] }],
    props: [
      { name: "items", type: "RadioGroupItem[]", description: "Its choices: a value, a label, and optionally disabled." },
      { name: "value", type: "string | null", description: "The chosen item's value, when controlled." },
      { name: "defaultValue", type: "string | null", default: "null", description: "The item chosen to start with, when uncontrolled." },
      { name: "onValueChange", type: "(value: string) => void", description: "Called as another item is chosen." },
      { name: "name", type: "string", description: "The name its value is submitted under in a form." },
      { name: "orientation", type: `"vertical" | "horizontal"`, default: `"vertical"`, description: "Whether its items run down the page or across it." },
      { name: "disabled", type: "boolean", description: "Turns every item off." },
      NATIVE("HTMLAttributes<HTMLDivElement>"),
    ],
  },
  stepper: {
    title: "Stepper",
    lead: "Two buttons on one piece of glass that step a number down or up.",
    usage: `import { Stepper } from "liquent";\n\n<Stepper aria-label="Copies" defaultValue={1} min={1} max={10} />`,
    examples: [{ name: "stepper", scene: "ocean", without: ["strands"] }],
    props: [
      { name: "value", type: "number", description: "Its number, when controlled." },
      { name: "defaultValue", type: "number", default: "0", description: "The number it starts at, when uncontrolled." },
      { name: "onValueChange", type: "(value: number) => void", description: "Called as the number changes." },
      { name: "min", type: "number", description: "The least it goes down to." },
      { name: "max", type: "number", description: "The most it goes up to." },
      { name: "step", type: "number", default: "1", description: "How much a press adds or takes away." },
      { name: "size", type: `"sm" | "md" | "lg"`, description: "Its height: 28, 32 or 40 px. With none, its own, or the size of the Modal it's in." },
      { name: "name", type: "string", description: "The name its value is submitted under in a form." },
      { name: "disabled", type: "boolean", description: "Turns both buttons off." },
      NATIVE("HTMLAttributes<HTMLDivElement>"),
    ],
  },
  select: {
    title: "Select",
    lead: "A button of glass that shows one choice and pops up the rest. The list is the browser's own.",
    usage: `import { Select } from "liquent";\n\n<Select aria-label="Appearance" items={[{ value: "auto", label: "Automatic" }]} />`,
    examples: [{ name: "select", scene: "valley" }],
    props: [
      { name: "items", type: "SelectItem[]", description: "Its choices: a value, a label, and optionally disabled." },
      { name: "value", type: "string", description: "The chosen item's value, when controlled." },
      { name: "defaultValue", type: "string", description: "The item chosen to start with, when uncontrolled. Defaults to the first." },
      { name: "onValueChange", type: "(value: string) => void", description: "Called as another item is chosen." },
      { name: "size", type: `"sm" | "md" | "lg"`, description: "Its height: 28, 32 or 40 px. With none, its own, or the size of the Modal it's in." },
      NATIVE("SelectHTMLAttributes<HTMLSelectElement>"),
    ],
  },
  progress: {
    title: "Progress",
    lead: "A bar that fills as something gets done, as a macOS progress bar.",
    usage: `import { Progress } from "liquent";\n\n<Progress aria-label="Uploading" value={0.4} />`,
    examples: [{ name: "progress", scene: "plain" }],
    props: [
      { name: "value", type: "number", description: "How far along it is, from 0 to max. Left out, it isn't known, and the bar keeps moving." },
      { name: "max", type: "number", default: "1", description: "The value at which it's done." },
      NATIVE("HTMLAttributes<HTMLDivElement>"),
    ],
  },
  popover: {
    title: "Popover",
    lead: "A card of glass that opens from a button and holds anything, growing out of the button as an iOS popover does.",
    usage: `import { Button, Popover } from "liquent";\n\n<Popover aria-label="Share album" trigger={<Button>Share album</Button>}>\n  …\n</Popover>`,
    examples: [{ name: "popover", scene: "ocean", height: 380 }],
    props: [
      { name: "trigger", type: "ReactElement", description: "What opens it: a Button, usually. It's told whether the popover is open, for assistive technology." },
      { name: "open", type: "boolean", description: "Whether it's open, when controlled." },
      { name: "defaultOpen", type: "boolean", default: "false", description: "Whether it starts open, when uncontrolled." },
      { name: "onOpenChange", type: "(open: boolean) => void", description: "Called as it opens and closes." },
      { name: "side", type: `"top" | "bottom"`, default: `"bottom"`, description: "Which side of the trigger it opens on, where there's room. Where there isn't, it opens on the other." },
      { name: "align", type: `"start" | "center" | "end"`, default: `"center"`, description: "Which of the trigger's edges it lines up with, as the text runs." },
      { name: "aria-label", type: "string", description: "Names it for assistive technology." },
      NATIVE("HTMLAttributes<HTMLDivElement>"),
    ],
  },
  tooltip: {
    title: "Tooltip",
    lead: "A few words in a capsule of glass, shown when the pointer rests on something or the keyboard reaches it, as macOS's help tags.",
    usage: `import { Button, Tooltip } from "liquent";\n\n<Tooltip content="Share">\n  <Button aria-label="Share" icon={<Share />} />\n</Tooltip>`,
    examples: [{ name: "tooltip", scene: "ocean", height: 220 }],
    props: [
      { name: "content", type: "ReactNode", description: "What it says: a few words." },
      { name: "children", type: "ReactElement", description: "What it's about: one element, which it describes for assistive technology while it shows." },
      { name: "side", type: `"top" | "bottom"`, default: `"top"`, description: "Which side it shows on, where there's room." },
      { name: "align", type: `"start" | "center" | "end"`, default: `"center"`, description: "Which of the element's edges it lines up with." },
      { name: "delay", type: "number", default: "500", description: "How long the pointer rests before it shows, in ms. With the keyboard it shows at once; a touch doesn't show it." },
    ],
  },
  toast: {
    title: "Toast",
    lead: "A banner of glass that drops in from the top, says one thing and goes by itself, as an iOS notification does.",
    usage: `import { toast, Toaster } from "liquent";\n\n<Toaster />\n\ntoast("Saved", { description: "To iCloud Drive" });`,
    examples: [{ name: "toast", scene: "ocean", height: 260 }],
    notes: <ToastNotes />,
    props: [
      { name: "toast(title, options)", type: "(title: ReactNode, options?: ToastOptions) => number", description: "Shows a toast and returns its id. Three show at most: the oldest goes to make room." },
      { name: "description", type: "ReactNode", description: "More about it, under the title." },
      { name: "icon", type: "ReactNode", description: "Drawn ahead of the title." },
      { name: "action", type: "{ label: ReactNode; onSelect: () => void }", description: "A button on it, such as Undo. Pressing it closes the toast." },
      { name: "duration", type: "number", default: "4000", description: "How long it stays, in ms. Infinity keeps it until it's closed. The pointer on it holds it." },
      { name: "dismissToast(id)", type: "(id: number) => void", description: "Takes a toast away sooner." },
    ],
  },
  "page-control": {
    title: "Page Control",
    lead: "iOS's page dots on a capsule of glass: one a page, the current one lit.",
    usage: `import { PageControl } from "liquent";\n\n<PageControl aria-label="Photos" count={5} value={page} onValueChange={setPage} />`,
    examples: [{ name: "page-control", scene: "valley", height: 200 }],
    props: [
      { name: "count", type: "number", description: "How many pages there are." },
      { name: "value", type: "number", description: "The page shown, from 0, when controlled." },
      { name: "defaultValue", type: "number", default: "0", description: "The page shown at first, when uncontrolled." },
      { name: "onValueChange", type: "(page: number) => void", description: "Called as a dot or an arrow key turns the page. Right to left, the left arrow goes forward." },
      NATIVE("HTMLAttributes<HTMLDivElement>"),
    ],
  },
  badge: {
    title: "Badge",
    lead: "A small capsule beside something, with a count or a word.",
    usage: `import { Badge } from "liquent";\n\n<Badge variant="filled" tint="#ff3b30">12</Badge>`,
    examples: [{ name: "badge", scene: "valley", height: 180 }],
    props: [
      { name: "variant", type: `"glass" | "filled"`, default: `"glass"`, description: "A frosted capsule, or filled with the accent colour, as an iOS badge's red is." },
      { name: "tint", type: "string", description: "Any CSS colour: the fill of a filled badge, the text of a glass one." },
      NATIVE("HTMLAttributes<HTMLSpanElement>"),
    ],
  },
  list: {
    title: "List",
    lead: "Rows on a card of glass, as iOS's Settings groups them: a heading over them, hairlines between them, and a chevron, a check, a value or a control at their ends.",
    usage: `import { List, ListItem, Switch } from "liquent";\n\n<List header="Connections">\n  <ListItem label="Wi-Fi" detail="Home" onClick={openWifi} />\n  <ListItem label="Airplane Mode" accessory={<Switch aria-label="Airplane Mode" />} />\n</List>`,
    examples: [{ name: "list", scene: "ocean", height: 300 }],
    props: [
      { name: "header", type: "ReactNode", description: "Small letters over the group. It names the list for assistive technology unless it has an aria-label." },
      { name: "footer", type: "ReactNode", description: "A note under the group." },
      { name: "ListItem label", type: "ReactNode", description: "What the row is." },
      { name: "ListItem description", type: "ReactNode", description: "A smaller line under the label." },
      { name: "ListItem icon", type: "ReactNode", description: "Ahead of the label; with iconTint, white on a rounded square of that colour, as Settings' icons are." },
      { name: "ListItem detail", type: "ReactNode", description: "The row's value, in grey at its end." },
      { name: "ListItem accessory", type: `"chevron" | "check" | "none" | ReactNode`, description: "What ends the row. A row with href or onClick has a chevron unless told otherwise." },
      { name: "ListItem href / onClick", type: "string / MouseEventHandler", description: "Makes the row a link or a button, lit while pressed." },
      { name: "ListItem destructive", type: "boolean", description: "Red, for a row that deletes or signs out." },
    ],
  },
  "navigation-bar": {
    title: "Navigation Bar",
    lead: "iOS's bar at the top of a page: buttons at its ends, and a large title under it that becomes the bar's own title as it scrolls up under it. Clear over the top of the page, glass once anything is under it.",
    usage: `import { Button, NavigationBar } from "liquent";\n\n<NavigationBar title="Inbox" leading={<Button>Mailboxes</Button>} trailing={<Button aria-label="Compose" icon={<Compose />} />} />`,
    examples: [{ name: "navigation-bar", scene: "valley", height: 460 }],
    props: [
      { name: "title", type: "ReactNode", description: "The page's title: large under the bar, and in it once that's scrolled under." },
      { name: "large", type: "boolean", default: "true", description: "Whether the title starts large. Without, it's always in the bar." },
      { name: "subtitle", type: "ReactNode", description: "A line under the large title." },
      { name: "leading", type: "ReactNode", description: "At the bar's start, as a back button." },
      { name: "trailing", type: "ReactNode", description: "At the bar's end: a few buttons." },
      NATIVE("HTMLAttributes<HTMLElement>"),
    ],
  },
  card: {
    title: "Card",
    lead: "A card of glass with a widget's corners and sizes, for a small piece of content over a picture: a forecast, an appointment, a summary.",
    usage: `import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "liquent";\n\n<Card size="small">\n  <CardHeader icon={<Sun />}>\n    <CardTitle>Tehran</CardTitle>\n    <CardDescription>Sunny</CardDescription>\n  </CardHeader>\n  <CardFooter>H 27° L 15°</CardFooter>\n</Card>`,
    examples: [
      {
        name: "card",
        scene: "flow",
        height: 280,
        title: "Over something that moves",
        text: "A canvas marked `data-liquent-backdrop` is read afresh every frame, so the glass bends it live, in Safari and on iPhone too.",
      },
      { name: "card-medium", scene: "valley", height: 260, title: "Medium, and pressed", text: "With interactive it answers a press as a widget does: it lights under the finger and gives a little." },
    ],
    props: [
      { name: "size", type: `"small" | "medium" | "large"`, description: "One of iOS's widget sizes: 170 square, 364 by 170, or 364 by 382. Left out, it's as large as what it holds." },
      { name: "interactive", type: "boolean", default: "false", description: "Whether it answers a press." },
      { name: "variant", type: `"regular" | "clear"`, description: "Frosted, or clear over a picture, as Glass." },
      { name: "tint", type: "string", description: "A colour that tints the glass." },
      { name: "CardHeader icon", type: "ReactNode", description: "Ahead of the title, as a widget's symbol." },
      { name: "CardFooter", type: "HTMLAttributes<HTMLDivElement>", description: "The last line, kept at the card's bottom however tall it is." },
      NATIVE("HTMLAttributes<HTMLDivElement>"),
    ],
  },
  gauge: {
    title: "Gauge",
    lead: "A value within a range, shown, not set: an open ring with the value in it, as a Lock Screen widget's, or a bar with a dot on it.",
    usage: `import { Gauge } from "liquent";\n\n<Gauge aria-label="Battery" value={72} tint="#34c759" />`,
    examples: [
      { name: "gauge", scene: "ocean", height: 200 },
      { name: "gauge-linear", scene: "ocean", height: 180, title: "Linear", text: "A gradient tint colours the whole bar, as a forecast's temperature range does." },
    ],
    props: [
      { name: "value", type: "number", description: "Where it stands." },
      { name: "min / max", type: "number", default: "0 / 100", description: "The range." },
      { name: "variant", type: `"circular" | "linear"`, default: `"circular"`, description: "A ring or a bar." },
      { name: "label", type: "ReactNode", description: "What's shown in the ring or over the bar: the value by default." },
      { name: "minLabel / maxLabel", type: "ReactNode", description: "The ends' labels." },
      { name: "tint", type: "string", description: "The filled part's colour; for a linear gauge a gradient too." },
      NATIVE("HTMLAttributes<HTMLDivElement>"),
    ],
  },
  disclosure: {
    title: "Disclosure",
    lead: "A row with a chevron that opens to show more under it: the chevron turns down, and what's under it grows into place.",
    usage: `import { Disclosure } from "liquent";\n\n<Disclosure label="Text options">…</Disclosure>`,
    examples: [{ name: "disclosure", scene: "valley", height: 260 }],
    props: [
      { name: "label", type: "ReactNode", description: "The row that opens and closes it." },
      { name: "open", type: "boolean", description: "Whether it's open, when controlled." },
      { name: "defaultOpen", type: "boolean", default: "false", description: "Whether it's open at first." },
      { name: "onOpenChange", type: "(open: boolean) => void", description: "Called as it opens or closes." },
      NATIVE("HTMLAttributes<HTMLDivElement>"),
    ],
  },
  spinner: {
    title: "Spinner",
    lead: "Spokes that light in turn while something of unknown length goes on, as a macOS spinning progress indicator.",
    usage: `import { Spinner } from "liquent";\n\n<Spinner aria-label="Loading messages" />`,
    examples: [
      { name: "spinner", scene: "plain" },
      { name: "spinner-button", scene: "plain", title: "In a button", text: "A Button with loading shows one in its icon's place, keeps its look and takes no presses." },
    ],
    props: [
      { name: "size", type: `"sm" | "md" | "lg"`, default: `"md"`, description: "How wide it is: 16, 20 or 32 px." },
      { name: "aria-label", type: "string", default: `"Loading"`, description: "What it's waiting on, for a screen reader." },
      NATIVE("HTMLAttributes<HTMLSpanElement>"),
    ],
  },
};

function Component({ doc }: { doc: Doc }) {
  const T = useT();
  // In a language that names it in its own words, its name in code stands beside them.
  const named = T(doc.title);
  return (
    <Page
      title={
        named === doc.title ? (
          named
        ) : (
          <>
            {named} <code className="page-name">{doc.title.replace(/ /g, "")}</code>
          </>
        )
      }
      lead={<Md text={doc.lead} />}
    >
      {doc.examples.map((example, index) => (
        <section key={example.name}>
          {example.title && <h2>{T(example.title)}</h2>}
          {example.text && (
            <p>
              <Md text={example.text} />
            </p>
          )}
          {/* The Glass page's lens is the one to play with: the sliders set it. */}
          {example.name === "glass-lens" ? (
            <LensDemo height={example.height ?? 360} />
          ) : (
            <Example name={example.name} scene={example.scene} without={example.without} height={example.height} bleed={example.bleed} />
          )}
          {index === 0 && (
            <>
              <h2>{T("Usage")}</h2>
              <Code>{doc.usage}</Code>
            </>
          )}
        </section>
      ))}
      <h2>{T("Props")}</h2>
      <Props rows={doc.props} />
      {doc.notes}
    </Page>
  );
}

export interface Route {
  path: string;
  title: string;
  render: () => ReactNode;
}

export const SECTIONS: { title: string; routes: Route[] }[] = [
  {
    title: "Getting started",
    routes: [
      { path: "/", title: "Introduction", render: () => <Introduction /> },
      { path: "/docs/installation", title: "Installation", render: () => <Installation /> },
      { path: "/docs/theming", title: "Theming", render: () => <Theming /> },
      { path: "/docs/skill", title: "Agent skill", render: () => <Skill /> },
    ],
  },
  {
    title: "Components",
    routes: Object.entries(COMPONENTS).map(([slug, doc]) => ({
      path: `/docs/components/${slug}`,
      title: doc.title,
      render: () => <Component doc={doc} />,
    })),
  },
];

/** macOS's more involved modals rebuilt with Modal, to see what it can hold. Not in the navigation. */
export const TRYOUT: Route = {
  path: "/try/modals",
  title: "Modal try-outs",
  render: () => (
    <Page title="Modal try-outs" lead="macOS's more involved modals, rebuilt with Modal as it is.">
      <h2>Wi-Fi details</h2>
      <Example name="modal-network" height={200} />
      <h2>Save panel</h2>
      <Example name="modal-save" height={200} />
      <h2>Print</h2>
      <Example name="modal-print" height={200} />
      <h2>Add account</h2>
      <Example name="modal-assistant" height={200} />
    </Page>
  ),
};

/** The site's visits and the package's downloads, for its author. Not in the navigation, and fetched only when opened. */
const StatsPage = lazy(() => import("./stats"));
export const STATS: Route = { path: "/stats", title: "Statistics", render: () => <StatsPage /> };

export const ROUTES: Route[] = SECTIONS.flatMap((section) => section.routes);
