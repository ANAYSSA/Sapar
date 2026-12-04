import React from 'react';
import { Image, Linking, View } from 'react-native';
import { useRouter, type Href } from 'expo-router';
import { LanguageSelector, useLocale } from '../../i18n';
import { brand } from '../../ui/tokens';
import { landingCopy } from './copy';
import { Action, Txt, tone } from './ui';

const repo = 'https://github.com/ANAYSSA/Sapar';

function Column({ title, children, wide }: { title: string; children: React.ReactNode; wide: boolean }) {
  return (
    <View style={{ gap: 0, flex: wide ? 1 : undefined, minWidth: wide ? 180 : undefined }}>
      <Txt accessibilityRole="header" style={{ fontSize: 12.5, fontWeight: '700', letterSpacing: 1.4, textTransform: 'uppercase', color: tone.gold, marginBottom: 4 }}>
        {title}
      </Txt>
      {children}
    </View>
  );
}

export function Footer({ width }: { width: number }) {
  const { language } = useLocale();
  const l = landingCopy[language];
  const router = useRouter();
  const wide = width >= 980;
  const pages: [string, Href][] = [
    [l.nav[0], '/city?mode=real'],
    [l.nav[1], '/route'],
    [l.nav[2], '/venues'],
    [l.nav[3], '/demo'],
    [l.nav[4], '/late-demo'],
    [l.nav[5], '/guide'],
  ];
  const link = (text: string, onPress: () => void, key?: string) => (
    <Action key={key ?? text} variant="linkOnDark" arrow={false} onPress={onPress} style={{ minHeight: 40 }}>
      {text}
    </Action>
  );
  const external = (url: string) => () => void Linking.openURL(url);
  return (
    <View
      accessibilityRole="contentinfo"
      style={{ backgroundColor: tone.night, borderRadius: wide ? 28 : 20, padding: wide ? 48 : 24, gap: wide ? 40 : 28 }}
    >
      <View style={{ flexDirection: wide ? 'row' : 'column', gap: wide ? 40 : 28 }}>
        <View style={{ gap: 14, flex: wide ? 1.3 : undefined, maxWidth: 380 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Image source={require('../../../assets/sapar/icon.png')} style={{ width: 44, height: 44, borderRadius: 11 }} />
            <Txt style={{ color: tone.ivory, fontSize: 26, fontWeight: '800', letterSpacing: 1.2 }}>{brand.name}</Txt>
          </View>
          <Txt style={{ color: tone.mutedOnDark, fontSize: 15, lineHeight: 22 }}>{l.footerAbout}</Txt>
          <LanguageSelector dark />
        </View>
        <Column title={l.footerNav} wide={wide}>
          {pages.map(([text, href]) => link(text, () => router.push(href), String(href)))}
        </Column>
        <Column title={l.footerData} wide={wide}>
          {link(l.osm, external('https://www.openstreetmap.org/copyright'))}
          {link(l.photoCredit, external('https://commons.wikimedia.org/wiki/File:210719_View_from_Palace_of_Peace_and_Reconciliation_to_Skyline.jpg'))}
          {link(l.hoursCredit, external(repo + '/blob/main/docs/ASTANA-CATALOG.md'))}
        </Column>
        <Column title={l.footerProject} wide={wide}>
          {link(l.repo, external(repo))}
          {link(l.report, external(repo + '/blob/main/docs/EXPERIMENT.md'))}
          <Txt style={{ color: tone.mutedOnDark, fontSize: 14, marginTop: 8 }}>{l.team}</Txt>
          <Txt style={{ color: tone.mutedOnDark, fontSize: 14 }}>IT FEST 2026 · Culture & TravelTech</Txt>
        </Column>
      </View>
      <View style={{ height: 1, backgroundColor: 'rgba(251,248,239,0.16)' }} />
      <Txt style={{ color: tone.mutedOnDark, fontSize: 13 }}>{l.version}</Txt>
    </View>
  );
}
