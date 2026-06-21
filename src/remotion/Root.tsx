import { Composition, getInputProps } from "remotion";
import { TwitterMockup, TwitterMockupProps } from "./TwitterMockup";

export const RemotionRoot: React.FC = () => {
  const props = getInputProps() as any;

  return (
    <>
      <Composition
        id="TwitterMockup"
        component={TwitterMockup}
        durationInFrames={props.durationInFrames || 150} // 5 seconds at 30fps default
        fps={30}
        width={props.width || 1080}
        height={props.height || 1080}
        defaultProps={{
          post: props.post,
          options: props.options,
          theme: props.theme || "dark",
        }}
      />
    </>
  );
};