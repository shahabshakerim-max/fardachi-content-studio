import React from "react";
import {Composition} from "remotion";
import {PromptingPilot} from "./PromptingPilot";
export const Root:React.FC=()=> <Composition id="PromptingPilot" component={PromptingPilot} durationInFrames={1170} fps={30} width={1080} height={1920}/>;