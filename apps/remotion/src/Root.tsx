import React from "react";
import { Composition, Still } from "remotion";
import defaultProjectSpec from "../../../projects/me-bau/dai-do-bung-bau/edit_spec.json";
import { FontPairingGallery } from "./FontPairingGallery";
import { HookGallery } from "./HookGallery";
import { StyleCompareSheet } from "./StyleCompareSheet";
import { TAP02_DURATION_FRAMES, Tap02ScrapbookVideo } from "./Tap02ScrapbookVideo";
import { Tap02Thumbnail } from "./Tap02Thumbnail";
import {
  ALL_7_HOOKS_VIDEO_DURATION,
  All7HooksVideo,
  HOOK_VIDEO_FRAMES,
  HookVideo01,
  HookVideo02,
  HookVideo03,
  HookVideo04,
  HookVideo05,
  HookVideo06,
  HookVideo07,
} from "./HookVideoGallery";
import {
  KU_ALL_4_HOOKS_DURATION,
  KU_HOOK_FRAMES,
  KhanUotAll4Hooks,
  KhanUotHook01,
  KhanUotHook02,
  KhanUotHook03,
  KhanUotHook04,
} from "./KhanUotHookGallery";
import {
  DBPP_ALL_7_DURATION,
  DBPP_HOOK_FRAMES,
  DaiBauPepewAll7Hooks,
  DaiBauPepewHook01,
  DaiBauPepewHook02,
  DaiBauPepewHook03,
  DaiBauPepewHook04,
  DaiBauPepewHook05,
  DaiBauPepewHook06,
  DaiBauPepewHook07,
  DaiBauPepewHookStills,
} from "./DaiBauPepewHooks";
import {
  AVISURE_ALL_7_DURATION,
  AVISURE_HOOK_FRAMES,
  AvisureAll7Hooks,
  AvisureHook01,
  AvisureHook02,
  AvisureHook03,
  AvisureHook04,
  AvisureHook05,
  AvisureHook06,
  AvisureHook07,
  AvisureHookStills,
} from "./AvisureHooks";
import { HookPreview, type HookPreviewProps } from "./HookPreview";
import { StoryboardPreview } from "./StoryboardPreview";
import { ThumbnailGallery } from "./ThumbnailGallery";
import { TikTokVideo } from "./TikTokVideo";
import { TransitionShowcase } from "./TransitionShowcase";
import type { EditSpec } from "./types";

const defaultProps: EditSpec = defaultProjectSpec as EditSpec;

const defaultHookPreviewProps: HookPreviewProps = {
  variant: 1,
  bgSrc: "projects/me-bau/tui-zip-gummi/hook_bg.jpg",
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition<EditSpec>
        id="TikTokVideo"
        component={TikTokVideo}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={Math.ceil((defaultProps.durationSec || 5) * 30)}
        defaultProps={defaultProps}
        calculateMetadata={({ props }) => {
          const fps = props.fps ?? 30;
          const durationInFrames = Math.max(30, Math.ceil((props.durationSec || 5) * fps));
          return {
            fps,
            durationInFrames,
          };
        }}
      />
      <Composition<EditSpec>
        id="StoryboardPreview"
        component={StoryboardPreview}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={Math.max(1, defaultProps.scenes?.length ?? 1)}
        defaultProps={defaultProps}
        calculateMetadata={({ props }) => ({
          durationInFrames: Math.max(1, props.scenes?.length ?? 1),
        })}
      />
      <Still<HookPreviewProps>
        id="HookPreview"
        component={HookPreview}
        width={1080}
        height={1920}
        defaultProps={defaultHookPreviewProps}
      />
      <Composition
        id="HookGallery"
        component={HookGallery}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={7}
      />
      <Still
        id="Tap02Thumbnail"
        component={Tap02Thumbnail}
        width={1080}
        height={1920}
      />
      <Composition
        id="Tap02ScrapbookVideo"
        component={Tap02ScrapbookVideo}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={TAP02_DURATION_FRAMES}
      />
      <Composition
        id="StyleCompareSheet"
        component={StyleCompareSheet}
        width={1680}
        height={2040}
        fps={30}
        durationInFrames={5}
      />
      <Composition id="All7HooksVideo" component={All7HooksVideo} width={1080} height={1920} fps={30} durationInFrames={ALL_7_HOOKS_VIDEO_DURATION} />
      <Composition id="HookVideo01" component={HookVideo01} width={1080} height={1920} fps={30} durationInFrames={HOOK_VIDEO_FRAMES} />
      <Composition id="HookVideo02" component={HookVideo02} width={1080} height={1920} fps={30} durationInFrames={HOOK_VIDEO_FRAMES} />
      <Composition id="HookVideo03" component={HookVideo03} width={1080} height={1920} fps={30} durationInFrames={HOOK_VIDEO_FRAMES} />
      <Composition id="HookVideo04" component={HookVideo04} width={1080} height={1920} fps={30} durationInFrames={HOOK_VIDEO_FRAMES} />
      <Composition id="HookVideo05" component={HookVideo05} width={1080} height={1920} fps={30} durationInFrames={HOOK_VIDEO_FRAMES} />
      <Composition id="HookVideo06" component={HookVideo06} width={1080} height={1920} fps={30} durationInFrames={HOOK_VIDEO_FRAMES} />
      <Composition id="HookVideo07" component={HookVideo07} width={1080} height={1920} fps={30} durationInFrames={HOOK_VIDEO_FRAMES} />
      <Composition id="KhanUotAll4Hooks" component={KhanUotAll4Hooks} width={1080} height={1920} fps={30} durationInFrames={KU_ALL_4_HOOKS_DURATION} />
      <Composition id="KhanUotHook01" component={KhanUotHook01} width={1080} height={1920} fps={30} durationInFrames={KU_HOOK_FRAMES} />
      <Composition id="KhanUotHook02" component={KhanUotHook02} width={1080} height={1920} fps={30} durationInFrames={KU_HOOK_FRAMES} />
      <Composition id="KhanUotHook03" component={KhanUotHook03} width={1080} height={1920} fps={30} durationInFrames={KU_HOOK_FRAMES} />
      <Composition id="KhanUotHook04" component={KhanUotHook04} width={1080} height={1920} fps={30} durationInFrames={KU_HOOK_FRAMES} />
      <Composition
        id="ThumbnailGallery"
        component={ThumbnailGallery}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={5}
      />
      <Composition
        id="TransitionShowcase"
        component={TransitionShowcase}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={480}
      />
      <Composition
        id="FontPairingGallery"
        component={FontPairingGallery}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={17}
      />
      <Composition id="DaiBauPepewHookStills" component={DaiBauPepewHookStills} width={1080} height={1920} fps={30} durationInFrames={7} />
      <Composition id="DaiBauPepewAll7Hooks" component={DaiBauPepewAll7Hooks} width={1080} height={1920} fps={30} durationInFrames={DBPP_ALL_7_DURATION} />
      <Composition id="DaiBauPepewHook01" component={DaiBauPepewHook01} width={1080} height={1920} fps={30} durationInFrames={DBPP_HOOK_FRAMES} />
      <Composition id="DaiBauPepewHook02" component={DaiBauPepewHook02} width={1080} height={1920} fps={30} durationInFrames={DBPP_HOOK_FRAMES} />
      <Composition id="DaiBauPepewHook03" component={DaiBauPepewHook03} width={1080} height={1920} fps={30} durationInFrames={DBPP_HOOK_FRAMES} />
      <Composition id="DaiBauPepewHook04" component={DaiBauPepewHook04} width={1080} height={1920} fps={30} durationInFrames={DBPP_HOOK_FRAMES} />
      <Composition id="DaiBauPepewHook05" component={DaiBauPepewHook05} width={1080} height={1920} fps={30} durationInFrames={DBPP_HOOK_FRAMES} />
      <Composition id="DaiBauPepewHook06" component={DaiBauPepewHook06} width={1080} height={1920} fps={30} durationInFrames={DBPP_HOOK_FRAMES} />
      <Composition id="DaiBauPepewHook07" component={DaiBauPepewHook07} width={1080} height={1920} fps={30} durationInFrames={DBPP_HOOK_FRAMES} />
      <Composition id="AvisureHookStills" component={AvisureHookStills} width={1080} height={1920} fps={30} durationInFrames={7} />
      <Composition id="AvisureAll7Hooks" component={AvisureAll7Hooks} width={1080} height={1920} fps={30} durationInFrames={AVISURE_ALL_7_DURATION} />
      <Composition id="AvisureHook01" component={AvisureHook01} width={1080} height={1920} fps={30} durationInFrames={AVISURE_HOOK_FRAMES} />
      <Composition id="AvisureHook02" component={AvisureHook02} width={1080} height={1920} fps={30} durationInFrames={AVISURE_HOOK_FRAMES} />
      <Composition id="AvisureHook03" component={AvisureHook03} width={1080} height={1920} fps={30} durationInFrames={AVISURE_HOOK_FRAMES} />
      <Composition id="AvisureHook04" component={AvisureHook04} width={1080} height={1920} fps={30} durationInFrames={AVISURE_HOOK_FRAMES} />
      <Composition id="AvisureHook05" component={AvisureHook05} width={1080} height={1920} fps={30} durationInFrames={AVISURE_HOOK_FRAMES} />
      <Composition id="AvisureHook06" component={AvisureHook06} width={1080} height={1920} fps={30} durationInFrames={AVISURE_HOOK_FRAMES} />
      <Composition id="AvisureHook07" component={AvisureHook07} width={1080} height={1920} fps={30} durationInFrames={AVISURE_HOOK_FRAMES} />
    </>
  );
};
