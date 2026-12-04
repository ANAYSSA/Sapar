import React, {useEffect, useRef, useState, type PropsWithChildren} from 'react';
import {AccessibilityInfo, Animated, Platform, type ViewStyle} from 'react-native';

export function useReducedMotion() {
  const [reduced,setReduced] = useState(true);
  useEffect(() => {
    let mounted = true;
    const update=(value:boolean)=>{if(mounted)setReduced(value);};
    if(Platform.OS==='web' && typeof window !== 'undefined' && window.matchMedia){
      const media=window.matchMedia('(prefers-reduced-motion: reduce)');
      update(media.matches);
      const onChange=(event:MediaQueryListEvent)=>update(event.matches);
      media.addEventListener('change',onChange);
      return ()=>{mounted=false;media.removeEventListener('change',onChange);};
    }
    AccessibilityInfo.isReduceMotionEnabled().then(update).catch(()=>{});
    const sub=AccessibilityInfo.addEventListener('reduceMotionChanged',update);
    return ()=>{mounted=false;sub.remove();};
  },[]);
  return reduced;
}

export function Reveal({children,identity,style}:PropsWithChildren<{identity?:string;style?:ViewStyle}>){
  const reduced=useReducedMotion(), progress=useRef(new Animated.Value(1)).current;
  useEffect(()=>{
    if(reduced){progress.setValue(1);return;}
    progress.setValue(0);
    const anim=Animated.timing(progress,{toValue:1,duration:170,useNativeDriver:Platform.OS!=='web'});
    anim.start();return ()=>anim.stop();
  },[progress,reduced,identity]);
  return <Animated.View style={[style,{opacity:progress.interpolate({inputRange:[0,1],outputRange:[0.7,1]}),transform:[{translateY:progress.interpolate({inputRange:[0,1],outputRange:[4,0]})}]}]}>{children}</Animated.View>;
}
