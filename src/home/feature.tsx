import React, { useState } from 'react';
import {
  Image,
  Pressable,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useLocale } from '../i18n';
import { Icon } from '../ui/icons';
import { serif } from '../ui/tokens';
import { Reveal } from '../ui/motion';
import { homeCopy } from './copy';
import { workspaceCopy } from './workspace-copy';

export function CityFeature() {
  const { language } = useLocale(),
    c = homeCopy[language],
    l = workspaceCopy[language],
    router = useRouter();
  const { width } = useWindowDimensions(),
    wide = width >= 840,
    small = width < 390;
  const [failed, setFailed] = useState(false);
  const size = wide ? Math.min(103, width * 0.064) : small ? 55 : 62;
  const mode = (target: 'case' | 'real') =>
    router.push({ pathname: '/city', params: { mode: target } });
  return (
    <View
      style={{
        flexDirection: wide ? 'row' : 'column',
        backgroundColor: '#103F3C',
        borderRadius: wide ? 22 : 16,
        overflow: 'hidden',
      }}
    >
      <View
        style={{
          width: wide ? '48%' : '100%',
          padding: wide ? 38 : 20,
          minHeight: wide ? 430 : 260,
          justifyContent: 'space-between',
          gap: 18,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Icon name="pin" size={17} color="#F4CE88" />
          <Text style={{ fontSize: 15, color: '#F4CE88', fontWeight: '600' }}>
            {c.country}
          </Text>
        </View>
        <Reveal>
          <Text
            accessibilityRole="header"
            style={{
              fontFamily: serif,
              fontSize: size,
              lineHeight: size * 1.02,
              color: '#FCF9ED',
              letterSpacing: -2,
            }}
          >
            {c.title}
          </Text>
          <Text
            style={{
              fontSize: wide ? 19 : 15,
              lineHeight: wide ? 27 : 21,
              color: '#E0EFE6',
              marginTop: 13,
              maxWidth: 435,
            }}
          >
            {l.heroIntro}
          </Text>
        </Reveal>
        <Reveal
          delay={60}
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={l.build}
            onPress={() => mode('case')}
            style={({ pressed }) => ({
              minHeight: 48,
              justifyContent: 'center',
              alignItems: 'center',
              paddingHorizontal: 16,
              borderRadius: 9,
              backgroundColor: pressed ? '#F3C671' : '#F6D48F',
              flexDirection: 'row',
              gap: 7,
            })}
          >
            <Text style={{ color: '#173D34', fontWeight: '700', fontSize: 16 }}>
              {l.build}
            </Text>
            <Icon name="arrow" color="#173D34" size={16} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={l.cityMap}
            onPress={() => mode('real')}
            style={({ pressed }) => ({
              minHeight: 46,
              justifyContent: 'center',
              paddingHorizontal: 10,
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <Text
              style={{
                color: '#FFF6E4',
                fontSize: 15,
                fontWeight: '600',
                textDecorationLine: 'underline',
              }}
            >
              {l.cityMap}
            </Text>
          </Pressable>
        </Reveal>
      </View>
      <View
        style={{
          flex: wide ? 1 : undefined,
          height: wide ? undefined : small ? 134 : 169,
          minHeight: wide ? 430 : undefined,
          backgroundColor: '#758571',
          overflow: 'hidden',
          justifyContent: 'flex-end',
          alignItems: 'flex-end',
        }}
      >
        {!failed && (
          <Reveal
            kind="photo"
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 0,
              bottom: 0,
            }}
          >
            <Image
              accessibilityLabel={c.caption}
              source={require('../../assets/city/nurzhol.jpg')}
              resizeMode="cover"
              onError={() => setFailed(true)}
              style={{ width: '100%', height: '100%' }}
            />
          </Reveal>
        )}
        <Text
          style={{
            color: '#fff',
            fontSize: 13,
            margin: 12,
            paddingVertical: 4,
            paddingHorizontal: 8,
            borderRadius: 5,
            overflow: 'hidden',
            backgroundColor: '#173A34',
          }}
        >
          {c.caption}
        </Text>
      </View>
    </View>
  );
}
