import { Composition, getInputProps } from "remotion";
import { ASPECT_RATIOS, FPS } from "../lib/aspect";
import { DEFAULT_OPTIONS, DEFAULT_POST } from "../lib/post";
import { DEFAULT_THEME, isThemeName } from "../lib/theme";
import type { PostDisplayOptions, TwitterPostProps } from "../types/TwitterPost";
import { TwitterMockup } from "./TwitterMockup";

type RenderInput = {
  post?: TwitterPostProps;
  options?: PostDisplayOptions;
  theme?: string;
  width?: number;
  height?: number;
  durationInFrames?: number;
};

export function RemotionRoot() {
  const input = getInputProps() as RenderInput;
  const fallback = ASPECT_RATIOS["1:1"];
  const themeInput = input.theme ?? null;
  const theme = isThemeName(themeInput) ? themeInput : DEFAULT_THEME;

  return (
    <Composition
      id="TwitterMockup"
      component={TwitterMockup}
      durationInFrames={input.durationInFrames || FPS * 5}
      fps={FPS}
      width={input.width || fallback.w}
      height={input.height || fallback.h}
      defaultProps={{
        post: input.post ?? DEFAULT_POST,
        options: input.options ?? DEFAULT_OPTIONS,
        theme,
      }}
    />
  );
}
