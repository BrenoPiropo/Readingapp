/** Motion DS-08 timings in milliseconds; all optional motion honors the OS preference. */
export const motion = {press:120,tab:200,entry:250,modal:250,calendar:300,progress:600,shimmer:1400,offset:8,pressScale:.985} as const;
export const motionDuration = (reduced:boolean,duration:number) => reduced?0:duration;
export const boundedProgress = (value:number) => Number.isFinite(value)?Math.max(0,Math.min(100,value)):0;
