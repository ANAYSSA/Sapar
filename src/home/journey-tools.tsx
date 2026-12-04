import React, {useState} from 'react';
import { Platform, Share, View } from 'react-native';
import { formatTime } from '../domain';
import type { Result } from '../domain/types';
import { useLocale } from '../i18n';
import { Btn, T, styles } from '../ui/atoms';
import type { Walk } from '../state/model';
const words={
  ru:{title:'Время в пути',travel:'Переходы',wait:'Ожидание',visit:'Посещения',share:'Поделиться маршрутом',save:'Скачать маршрут',mins:'мин',error:'Не удалось передать маршрут.',no:'Продолжения нет',fixed:'План и фактическая история'},
  kk:{title:'Серуен уақыты',travel:'Жол',wait:'Күту',visit:'Сапарлар',share:'Бағытпен бөлісу',save:'Бағытты жүктеу',mins:'мин',error:'Бағытты жіберу мүмкін болмады.',no:'Келесі аялдама жоқ',fixed:'Жоспар және аяқталған сапарлар'},
  en:{title:'Time breakdown',travel:'Travel',wait:'Waiting',visit:'Visits',share:'Share itinerary',save:'Download itinerary',mins:'min',error:'The itinerary could not be shared.',no:'No further stops',fixed:'Plan and completed visits'}
};
export function JourneyTools({w,r}:{w:Walk;r:Result}){
  const {language,t}=useLocale(), l=words[language], [error,setError]=useState(false);
  const stops=[...w.history,...r.stops], travel=stops.reduce((n,s)=>n+s.travel,0),wait=stops.reduce((n,s)=>n+s.wait,0),visit=stops.reduce((n,s)=>n+s.end-s.start,0);
  async function share(){
    const text=['SAPAR · '+l.fixed, formatTime(w.params.start)+' — '+formatTime(w.params.start+w.params.budget),
      ...stops.map(s=>s.id+' · '+t(w.data.venues.find(v=>v.id===s.id)?.name??s.id)+' · '+formatTime(s.start)+'–'+formatTime(s.end)+('actualExit' in s?' · ✓ '+formatTime(Number(s.actualExit)):'')),
      ...(r.ticketIssue?[t(r.ticketIssue.reason)]:[]),...(!r.stops.length?[l.no]:[])].join('\n');
    try{
      setError(false);
      if(Platform.OS!=='web'){await Share.share({message:text});return;}
      const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
      const a=document.createElement('a');a.href=url;a.download='SAPAR-itinerary.txt';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
    }catch{setError(true);}
  }
  return <View style={{gap:10}}>
    <T kind="label">{l.title}</T>
    <View style={styles.wrap}>{[[l.travel,travel],[l.wait,wait],[l.visit,visit]].map(([name,n])=><T key={name} kind="small">{name} · {n} {l.mins}</T>)}</View>
    <Btn kind="secondary" icon="route" onPress={()=>void share()}>{Platform.OS==='web'?l.save:l.share}</Btn>
    {error&&<T kind="small">{l.error}</T>}
  </View>;
}
