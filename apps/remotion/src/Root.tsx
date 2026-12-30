import React from "react";
import { Composition, Still } from "remotion";
import defaultProjectSpec from "../../../projects/me-bau/dai-do-bung-bau/edit_spec.json";
import { FontPairingGallery } from "./FontPairingGallery";
import { HookGallery } from "./HookGallery";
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
    </>
  );
};
