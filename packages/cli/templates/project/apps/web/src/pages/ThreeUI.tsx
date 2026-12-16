import { useState, useEffect, useRef, Component, type ReactNode, type ComponentType, lazy, Suspense } from "react";
import { Link } from "react-router-dom";

const loaders: Record<string, () => Promise<{ default: ComponentType }>> = {
  AmberHalftone: () => import("@designcodeio/threeui/components/AmberHalftone").then(m => ({ default: m.AmberHalftone })),
  AnimatedTopDock: () => import("@designcodeio/threeui/components/AnimatedTopDock").then(m => ({ default: m.AnimatedTopDock })),
  AudioWordmark: () => import("@designcodeio/threeui/components/AudioWordmark").then(m => ({ default: m.AudioWordmark })),
  BallStudy: () => import("@designcodeio/threeui/components/BallStudy").then(m => ({ default: m.BallStudy })),
  BellFieldBackground: () => import("@designcodeio/threeui/components/BellFieldBackground").then(m => ({ default: m.BellFieldBackground })),
  BestsellersBookShowcase: () => import("@designcodeio/threeui/components/BestsellersBookShowcase").then(m => ({ default: m.BestsellersBookShowcase })),
  BookshelfScene: () => import("@designcodeio/threeui/components/BookshelfScene").then(m => ({ default: m.BookshelfScene })),
  BrandOrbs: () => import("@designcodeio/threeui/components/BrandOrbs").then(m => ({ default: m.BrandOrbs })),
  CharacterCarousel: () => import("@designcodeio/threeui/components/CharacterCarousel").then(m => ({ default: m.CharacterCarousel })),
  CharacterFilmstrip: () => import("@designcodeio/threeui/components/CharacterFilmstrip").then(m => ({ default: m.CharacterFilmstrip })),
  CharacterWave: () => import("@designcodeio/threeui/components/CharacterWave").then(m => ({ default: m.CharacterWave })),
  CircleButtons: () => import("@designcodeio/threeui/components/CircleButtons").then(m => ({ default: m.CircleButtons })),
  ClothStudy: () => import("@designcodeio/threeui/components/ClothStudy").then(m => ({ default: m.ClothStudy })),
  CloudField: () => import("@designcodeio/threeui/components/CloudField").then(m => ({ default: m.CloudField })),
  CompleteShelfLandingPage: () => import("@designcodeio/threeui/components/CompleteShelfLandingPage").then(m => ({ default: m.CompleteShelfLandingPage })),
  CondensationBackground: () => import("@designcodeio/threeui/components/CondensationBackground").then(m => ({ default: m.CondensationBackground })),
  ConnectivityGraph: () => import("@designcodeio/threeui/components/ConnectivityGraph").then(m => ({ default: m.ConnectivityGraph })),
  ConstellationField: () => import("@designcodeio/threeui/components/ConstellationField").then(m => ({ default: m.ConstellationField })),
  CrtBackground: () => import("@designcodeio/threeui/components/CrtBackground").then(m => ({ default: m.CrtBackground })),
  DataField: () => import("@designcodeio/threeui/components/DataField").then(m => ({ default: m.DataField })),
  DefenseLines: () => import("@designcodeio/threeui/components/DefenseLines").then(m => ({ default: m.DefenseLines })),
  DiagnosticsPanel: () => import("@designcodeio/threeui/components/DiagnosticsPanel").then(m => ({ default: m.DiagnosticsPanel })),
  DimensionalField: () => import("@designcodeio/threeui/components/DimensionalField").then(m => ({ default: m.DimensionalField })),
  DotBorderButton: () => import("@designcodeio/threeui/components/DotBorderButton").then(m => ({ default: m.DotBorderButton })),
  DotMatrixBackground: () => import("@designcodeio/threeui/components/DotMatrixBackground").then(m => ({ default: m.DotMatrixBackground })),
  EditorialIntroSection: () => import("@designcodeio/threeui/components/EditorialIntroSection").then(m => ({ default: m.EditorialIntroSection })),
  ElementsBackground: () => import("@designcodeio/threeui/components/ElementsBackground").then(m => ({ default: m.ElementsBackground })),
  ElementsCollection: () => import("@designcodeio/threeui/components/ElementsCollection").then(m => ({ default: m.ElementsCollection })),
  EmberStorm: () => import("@designcodeio/threeui/components/EmberStorm").then(m => ({ default: m.EmberStorm })),
  EmeraldHorizonBackground: () => import("@designcodeio/threeui/components/EmeraldHorizonBackground").then(m => ({ default: m.EmeraldHorizonBackground })),
  EngravedCertificate: () => import("@designcodeio/threeui/components/EngravedCertificate").then(m => ({ default: m.EngravedCertificate })),
  ExpanseField: () => import("@designcodeio/threeui/components/ExpanseField").then(m => ({ default: m.ExpanseField })),
  FloatingDotsCta: () => import("@designcodeio/threeui/components/FloatingDotsCta").then(m => ({ default: m.FloatingDotsCta })),
  FlowField: () => import("@designcodeio/threeui/components/FlowField").then(m => ({ default: m.FlowField })),
  FluidFieldBackground: () => import("@designcodeio/threeui/components/FluidFieldBackground").then(m => ({ default: m.FluidFieldBackground })),
  FluxVortex: () => import("@designcodeio/threeui/components/FluxVortex").then(m => ({ default: m.FluxVortex })),
  Gallery: () => import("@designcodeio/threeui/components/Gallery").then(m => ({ default: m.Gallery })),
  GalleryHeading: () => import("@designcodeio/threeui/components/GalleryHeading").then(m => ({ default: m.GalleryHeading })),
  GatewayFlow: () => import("@designcodeio/threeui/components/GatewayFlow").then(m => ({ default: m.GatewayFlow })),
  GenerateButton: () => import("@designcodeio/threeui/components/GenerateButton").then(m => ({ default: m.GenerateButton })),
  GenerativeTree: () => import("@designcodeio/threeui/components/GenerativeTree").then(m => ({ default: m.GenerativeTree })),
  GlassmorphismCta: () => import("@designcodeio/threeui/components/GlassmorphismCta").then(m => ({ default: m.GlassmorphismCta })),
  GlobeCollection: () => import("@designcodeio/threeui/components/GlobeCollection").then(m => ({ default: m.GlobeCollection })),
  GradientBeamCta: () => import("@designcodeio/threeui/components/GradientBeamCta").then(m => ({ default: m.GradientBeamCta })),
  GradientCta: () => import("@designcodeio/threeui/components/GradientCta").then(m => ({ default: m.GradientCta })),
  GradientPillButton: () => import("@designcodeio/threeui/components/GradientPillButton").then(m => ({ default: m.GradientPillButton })),
  HalftoneFlow: () => import("@designcodeio/threeui/components/HalftoneFlow").then(m => ({ default: m.HalftoneFlow })),
  IgnitionButton: () => import("@designcodeio/threeui/components/IgnitionButton").then(m => ({ default: m.IgnitionButton })),
  InductionButton: () => import("@designcodeio/threeui/components/InductionButton").then(m => ({ default: m.InductionButton })),
  InterfaceLines: () => import("@designcodeio/threeui/components/InterfaceLines").then(m => ({ default: m.InterfaceLines })),
  JapaneseTowerLandscape: () => import("@designcodeio/threeui/components/JapaneseTowerLandscape").then(m => ({ default: m.JapaneseTowerLandscape })),
  KageLandingPage: () => import("@designcodeio/threeui/components/KageLandingPage").then(m => ({ default: m.KageLandingPage })),
  KoiStudies: () => import("@designcodeio/threeui/components/KoiStudies").then(m => ({ default: m.KoiStudies })),
  LandscapeScene: () => import("@designcodeio/threeui/components/LandscapeScene").then(m => ({ default: m.LandscapeScene })),
  LaserCollection: () => import("@designcodeio/threeui/components/LaserCollection").then(m => ({ default: m.LaserCollection })),
  LaunchButton: () => import("@designcodeio/threeui/components/LaunchButton").then(m => ({ default: m.LaunchButton })),
  LiquidFormBackground: () => import("@designcodeio/threeui/components/LiquidFormBackground").then(m => ({ default: m.LiquidFormBackground })),
  LiquidMetalButton: () => import("@designcodeio/threeui/components/LiquidMetalButton").then(m => ({ default: m.LiquidMetalButton })),
  LogicCoreField: () => import("@designcodeio/threeui/components/LogicCoreField").then(m => ({ default: m.LogicCoreField })),
  LumenCta: () => import("@designcodeio/threeui/components/LumenCta").then(m => ({ default: m.LumenCta })),
  MengToSketchbookLandingPage: () => import("@designcodeio/threeui/components/MengToSketchbookLandingPage").then(m => ({ default: m.MengToSketchbookLandingPage })),
  MorphingGlyphCloud: () => import("@designcodeio/threeui/components/MorphingGlyphCloud").then(m => ({ default: m.MorphingGlyphCloud })),
  NebulaBackground: () => import("@designcodeio/threeui/components/NebulaBackground").then(m => ({ default: m.NebulaBackground })),
  NeonTypography: () => import("@designcodeio/threeui/components/NeonTypography").then(m => ({ default: m.NeonTypography })),
  NewsletterFooterSection: () => import("@designcodeio/threeui/components/NewsletterFooterSection").then(m => ({ default: m.NewsletterFooterSection })),
  OrbitalSphereBackground: () => import("@designcodeio/threeui/components/OrbitalSphereBackground").then(m => ({ default: m.OrbitalSphereBackground })),
  OutlineTypeflow: () => import("@designcodeio/threeui/components/OutlineTypeflow").then(m => ({ default: m.OutlineTypeflow })),
  ParticleDrift: () => import("@designcodeio/threeui/components/ParticleDrift").then(m => ({ default: m.ParticleDrift })),
  ParticleNetwork: () => import("@designcodeio/threeui/components/ParticleNetwork").then(m => ({ default: m.ParticleNetwork })),
  ParticleWordmark: () => import("@designcodeio/threeui/components/ParticleWordmark").then(m => ({ default: m.ParticleWordmark })),
  PerformanceGauges: () => import("@designcodeio/threeui/components/PerformanceGauges").then(m => ({ default: m.PerformanceGauges })),
  PlasmaButton: () => import("@designcodeio/threeui/components/PlasmaButton").then(m => ({ default: m.PlasmaButton })),
  PortalFieldCollection: () => import("@designcodeio/threeui/components/PortalFieldCollection").then(m => ({ default: m.PortalFieldCollection })),
  PredictiveArcCanvas: () => import("@designcodeio/threeui/components/PredictiveArcCanvas").then(m => ({ default: m.PredictiveArcCanvas })),
  RectangleButtons: () => import("@designcodeio/threeui/components/RectangleButtons").then(m => ({ default: m.RectangleButtons })),
  RibbonFieldBackground: () => import("@designcodeio/threeui/components/RibbonFieldBackground").then(m => ({ default: m.RibbonFieldBackground })),
  RippleStudy: () => import("@designcodeio/threeui/components/RippleStudy").then(m => ({ default: m.RippleStudy })),
  SemanticBloom: () => import("@designcodeio/threeui/components/SemanticBloom").then(m => ({ default: m.SemanticBloom })),
  ShaderButtons: () => import("@designcodeio/threeui/components/ShaderButtons").then(m => ({ default: m.ShaderButtons })),
  Sketchbook: () => import("@designcodeio/threeui/components/Sketchbook").then(m => ({ default: m.Sketchbook })),
  SkeuomorphicToggle: () => import("@designcodeio/threeui/components/SkeuomorphicToggle").then(m => ({ default: m.SkeuomorphicToggle })),
  SkeuomorphicToggleCollection: () => import("@designcodeio/threeui/components/SkeuomorphicToggleCollection").then(m => ({ default: m.SkeuomorphicToggleCollection })),
  SlidingTextCta: () => import("@designcodeio/threeui/components/SlidingTextCta").then(m => ({ default: m.SlidingTextCta })),
  SparkBadge: () => import("@designcodeio/threeui/components/SparkBadge").then(m => ({ default: m.SparkBadge })),
  SpinningBorderButton: () => import("@designcodeio/threeui/components/SpinningBorderButton").then(m => ({ default: m.SpinningBorderButton })),
  StreamConvergenceBackground: () => import("@designcodeio/threeui/components/StreamConvergenceBackground").then(m => ({ default: m.StreamConvergenceBackground })),
  StructureFlowCollection: () => import("@designcodeio/threeui/components/StructureFlowCollection").then(m => ({ default: m.StructureFlowCollection })),
  SylvaHero: () => import("@designcodeio/threeui/components/SylvaHero").then(m => ({ default: m.SylvaHero })),
  SylvaLivingWorldScene: () => import("@designcodeio/threeui/components/SylvaLivingWorldScene").then(m => ({ default: m.SylvaLivingWorldScene })),
  TactileButton: () => import("@designcodeio/threeui/components/TactileButton").then(m => ({ default: m.TactileButton })),
  TempleNightScene: () => import("@designcodeio/threeui/components/TempleNightScene").then(m => ({ default: m.TempleNightScene })),
  TextAnimationCollection: () => import("@designcodeio/threeui/components/TextAnimationCollection").then(m => ({ default: m.TextAnimationCollection })),
  TextPathStudies: () => import("@designcodeio/threeui/components/TextPathStudies").then(m => ({ default: m.TextPathStudies })),
  ThinkingButton: () => import("@designcodeio/threeui/components/ThinkingButton").then(m => ({ default: m.ThinkingButton })),
  ThreeUIIntro: () => import("@designcodeio/threeui/components/ThreeUIIntro").then(m => ({ default: m.ThreeUIIntro })),
  TopoField: () => import("@designcodeio/threeui/components/TopoField").then(m => ({ default: m.TopoField })),
  TopologyField: () => import("@designcodeio/threeui/components/TopologyField").then(m => ({ default: m.TopologyField })),
  TypographyVortexCanvas: () => import("@designcodeio/threeui/components/TypographyVortexCanvas").then(m => ({ default: m.TypographyVortexCanvas })),
  UplinkLoader: () => import("@designcodeio/threeui/components/UplinkLoader").then(m => ({ default: m.UplinkLoader })),
  VoidField: () => import("@designcodeio/threeui/components/VoidField").then(m => ({ default: m.VoidField })),
  WarpFieldBackground: () => import("@designcodeio/threeui/components/WarpFieldBackground").then(m => ({ default: m.WarpFieldBackground })),
  WireframeForms: () => import("@designcodeio/threeui/components/WireframeForms").then(m => ({ default: m.WireframeForms })),
  WovenCloth: () => import("@designcodeio/threeui/components/WovenCloth").then(m => ({ default: m.WovenCloth })),
};

const ALL_NAMES = Object.keys(loaders);

const CATEGORIES: Record<string, string[]> = {
  Backgrounds: ["BellFieldBackground","CloudField","CondensationBackground","ConstellationField","CrtBackground","DimensionalField","DotMatrixBackground","ElementsBackground","EmeraldHorizonBackground","ExpanseField","FlowField","FluidFieldBackground","LiquidFormBackground","LogicCoreField","NebulaBackground","OrbitalSphereBackground","RibbonFieldBackground","StreamConvergenceBackground","TopoField","TopologyField","VoidField","WarpFieldBackground","DataField","InterfaceLines","DefenseLines"],
  Buttons: ["CircleButtons","DotBorderButton","GenerateButton","GradientPillButton","IgnitionButton","InductionButton","LaunchButton","LiquidMetalButton","PlasmaButton","RectangleButtons","ShaderButtons","SkeuomorphicToggle","SkeuomorphicToggleCollection","SparkBadge","SpinningBorderButton","TactileButton","ThinkingButton"],
  Effects: ["AmberHalftone","BrandOrbs","EmberStorm","FluxVortex","GatewayFlow","HalftoneFlow","MorphingGlyphCloud","ParticleDrift","ParticleNetwork","PredictiveArcCanvas","RippleStudy","SemanticBloom","WovenCloth","GenerativeTree","ConnectivityGraph","PortalFieldCollection"],
  CTAs: ["FloatingDotsCta","GlassmorphismCta","GradientBeamCta","GradientCta","LumenCta","SlidingTextCta","EditorialIntroSection","NewsletterFooterSection","SylvaHero"],
  Typography: ["AudioWordmark","NeonTypography","OutlineTypeflow","ParticleWordmark","TextAnimationCollection","TextPathStudies","TypographyVortexCanvas","GalleryHeading"],
  Scenes: ["BallStudy","BestsellersBookShowcase","BookshelfScene","CharacterCarousel","CharacterFilmstrip","CharacterWave","ClothStudy","CompleteShelfLandingPage","DiagnosticsPanel","ElementsCollection","EngravedCertificate","Gallery","GlobeCollection","JapaneseTowerLandscape","KageLandingPage","KoiStudies","LandscapeScene","LaserCollection","MengToSketchbookLandingPage","PerformanceGauges","Sketchbook","StructureFlowCollection","SylvaLivingWorldScene","TempleNightScene","ThreeUIIntro","UplinkLoader","WireframeForms","AnimatedTopDock"],
};

class ErrorBound extends Component<{ children: ReactNode; fallback: ReactNode }, { err: boolean }> {
  state = { err: false };
  static getDerivedStateFromError() { return { err: true }; }
  render() { return this.state.err ? this.props.fallback : this.props.children; }
}

const compCache: Record<string, ComponentType> = {};
function getLazy(name: string) {
  if (!compCache[name]) compCache[name] = lazy(loaders[name]);
  return compCache[name];
}

function useVisible(ref: React.RefObject<HTMLElement | null>) {
  const [vis, setVis] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => setVis(e.isIntersecting), { rootMargin: "100px" });
    obs.observe(el);
    return () => obs.disconnect();
  }, [ref]);
  return vis;
}

const COMP_TO_CAT: Record<string, string> = {};
Object.entries(CATEGORIES).forEach(([cat, names]) => names.forEach(n => { COMP_TO_CAT[n] = cat; }));

function PreviewCard({ name, isActive, onClick }: { name: string; isActive: boolean; onClick: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  const vis = useVisible(ref);
  const Comp = vis ? getLazy(name) : null;
  const label = name.replace(/([A-Z])/g, " $1").trim();
  const catName = COMP_TO_CAT[name] || "Scenes";

  return (
    <button ref={ref} onClick={onClick} className={`group relative overflow-hidden rounded-xl border text-left transition-all ${isActive ? "border-slate-400 ring-2 ring-slate-200 shadow-lg" : "border-slate-200 hover:border-slate-300 hover:shadow-md"}`}>
      <div className="relative h-40 w-full overflow-hidden rounded-t-xl bg-slate-900">
        {Comp ? (
          <ErrorBound fallback={<div className="flex h-full items-center justify-center text-[10px] text-slate-500">Preview unavailable</div>}>
            <Suspense fallback={<div className="flex h-full items-center justify-center"><div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-600 border-t-slate-300" /></div>}>
              <div className="pointer-events-none h-full w-full"><Comp /></div>
            </Suspense>
          </ErrorBound>
        ) : (
          <div className="flex h-full items-center justify-center"><div className="h-5 w-5 animate-pulse rounded-full bg-slate-700" /></div>
        )}
      </div>
      <div className="bg-white px-3 py-2 border-t border-slate-100">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-slate-900">{label}</p>
            <p className="truncate text-[10px] font-mono text-slate-400">{name}</p>
          </div>
          <span className={`shrink-0 rounded px-1.5 py-0.5 text-[9px] font-bold uppercase ${
            catName === "Backgrounds" ? "bg-slate-100 text-slate-500" :
            catName === "Buttons" ? "bg-violet-50 text-violet-500" :
            catName === "Effects" ? "bg-cyan-50 text-cyan-600" :
            catName === "CTAs" ? "bg-rose-50 text-rose-500" :
            catName === "Typography" ? "bg-amber-50 text-amber-600" :
            "bg-emerald-50 text-emerald-600"
          }`}>{catName}</span>
        </div>
      </div>
    </button>
  );
}

export default function ThreeUIPage() {
  const [selected, setSelected] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [cat, setCat] = useState("All");

  const cats = ["All", ...Object.keys(CATEGORIES)];
  const list = cat === "All"
    ? ALL_NAMES.filter(n => n.toLowerCase().includes(search.toLowerCase()))
    : (CATEGORIES[cat] || []).filter(n => n.toLowerCase().includes(search.toLowerCase()));

  const SelComp = selected ? getLazy(selected) : null;

  return (
    <div className="min-h-screen bg-white">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 pt-8">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" /></svg>
          __APP_NAME__
        </Link>
        <a href="https://threeui.com" target="_blank" rel="noopener" className="text-sm font-medium text-slate-500 hover:text-slate-900">ThreeUI &#8599;</a>
      </header>

      <div className="mx-auto max-w-6xl px-6 pb-20 pt-10">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-6 w-6 text-slate-600">
              <path d="M12 2L2 7l10 5 10-5-10-5Z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">3D Components</h1>
          <p className="mt-2 text-slate-500">
            <span className="font-semibold text-slate-700">{ALL_NAMES.length}</span> interactive Three.js components powered by{" "}
            <a href="https://threeui.com" target="_blank" rel="noopener" className="font-medium text-slate-700 underline decoration-slate-300 hover:decoration-slate-500">ThreeUI</a>
          </p>
        </div>

        <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-xs">
            <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8" /><path d="M21 21l-4.3-4.3" strokeLinecap="round" /></svg>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search components..." className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-100" />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {cats.map(c => (
              <button key={c} onClick={() => setCat(c)} className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${cat === c ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
                {c} ({c === "All" ? ALL_NAMES.length : (CATEGORIES[c] || []).length})
              </button>
            ))}
          </div>
        </div>

        {selected && SelComp && (
          <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 shadow-sm">
            <div className="relative h-80 w-full bg-slate-900">
              <ErrorBound fallback={<div className="flex h-full items-center justify-center text-sm text-slate-400">Preview unavailable — use the import code below</div>}>
                <Suspense fallback={<div className="flex h-full items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-600 border-t-slate-300" /></div>}>
                  <SelComp />
                </Suspense>
              </ErrorBound>
              <button onClick={() => setSelected(null)} className="absolute right-3 top-3 rounded-full bg-black/30 p-1.5 text-white/80 backdrop-blur hover:bg-black/50">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path d="M6 18L18 6M6 6l12 12" strokeLinecap="round" /></svg>
              </button>
            </div>
            <div className="bg-white p-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-slate-900">{selected.replace(/([A-Z])/g, " $1").trim()}</h3>
                  <p className="mt-0.5 text-xs font-mono text-slate-400">{selected}</p>
                </div>
                <button onClick={() => navigator.clipboard.writeText(`import { ${selected} } from "@designcodeio/threeui/components/${selected}";`)} className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-200">Copy Import</button>
              </div>
              <div className="mt-4 rounded-lg border border-slate-100 bg-slate-50 p-4">
                <pre className="overflow-x-auto text-xs text-slate-700"><code>{`import { ${selected} } from "@designcodeio/threeui/components/${selected}";

export function MySection() {
  return (
    <div style={{ width: "100%", height: "400px" }}>
      <${selected} />
    </div>
  );
}`}</code></pre>
              </div>
            </div>
          </div>
        )}

        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {list.map(name => (
            <PreviewCard key={name} name={name} isActive={selected === name} onClick={() => setSelected(selected === name ? null : name)} />
          ))}
        </div>

        {list.length === 0 && (
          <div className="mt-16 text-center"><p className="text-sm text-slate-400">No components match &ldquo;{search}&rdquo;</p></div>
        )}

      </div>
    </div>
  );
}
