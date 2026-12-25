import React from "react";
import {Composition} from "remotion";
import {PromptingPilot} from "./PromptingPilot";
import {DURATION_IN_FRAMES} from "./duration.generated";
export const Root:React.FC=()=> <Composition id="PromptingPilot" component={PromptingPilot} durationInFrames={DURATION_IN_FRAMES} fps={30} width={1080} height={1920}/>;