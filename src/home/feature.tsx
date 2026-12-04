import React from 'react';
import { Image, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { useLocale } from '../i18n';
import { Icon } from '../ui/icons';
import { serif } from '../ui/tokens';
import { homeCopy } from './copy';

export function CityFeature() {
  const { language } = useLocale(), copy = homeCopy[language], router = useRouter();
  const width = useWindowDimensions().width, desktop = width >= 840;
  const narrow = width < 380;
  const tall = desktop ? (width >= 1250 ? 450 : 405) : 236;
  const titleSize = desktop ? (width >= 1250 ? 73 : 52) : (narrow ? 34 : 41);
  return (
    <View style={{minHeight:tall, flexDirection:'row', backgroundColor:'#103E3B', borderRadius:20, overflow:'hidden'}}>
      <View style={{width:desktop?'52%':'58%', padding:desktop?(width>=1250?34:22):16, justifyContent:'space-between', gap:12}}>
        <View style={{flexDirection:'row', alignItems:'center', gap:7}}>
          <Icon name="pin" size={16} color="#F1C276"/><Text style={{color:'#FAE6B9',fontSize:desktop?15:12,fontWeight:'600'}}>{copy.country}</Text>
        </View>
        <View style={{gap:desktop?14:7}}>
          <Text accessibilityRole="header" style={{fontFamily:serif,color:'#FFFFF6',fontSize:titleSize,lineHeight:titleSize*1.02,letterSpacing:desktop?-2:-1}}>{copy.title}</Text>
          {desktop && <Text style={{fontSize:width>=1250?19:16,lineHeight:width>=1250?28:23,color:'#DBECE3',maxWidth:325}}>{copy.intro}</Text>}
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={copy.map} onPress={()=>router.push('/city')} style={({pressed})=>({alignSelf:'flex-start', flexDirection:'row',alignItems:'center',gap:7, paddingHorizontal:desktop?17:10,minHeight:desktop?48:44,borderRadius:9, backgroundColor:pressed?'#EAAE53':'#F5CE86'})}>
          <Text style={{color:'#163F37',fontWeight:'700',fontSize:desktop?16:13,flexShrink:1}}>{copy.map}</Text><Icon name="arrow" size={desktop?18:14} color="#163F37"/>
        </Pressable>
      </View>
      <View style={{flex:1, position:'relative', backgroundColor:'#AFBAA6'}}>
        <Image resizeMode="cover" accessibilityLabel={copy.caption} source={require('../../assets/city/nurzhol.jpg')} style={{position:'absolute',top:0,bottom:0,left:0,right:0,width:'100%',height:'100%'}} />
        <View style={{position:'absolute',bottom:desktop?16:8,right:desktop?16:6,backgroundColor:'rgba(14,37,34,0.86)',borderRadius:5,paddingVertical:4,paddingHorizontal:7}}>
          <Text style={{fontSize:desktop?13:10,color:'white'}}>{copy.caption}</Text>
        </View>
      </View>
    </View>
  );
}
